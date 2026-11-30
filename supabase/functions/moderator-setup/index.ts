import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // POST /functions/v1/moderator-setup -> create the first moderator account
    // Body: { setupKey, email, password, fullName }
    if (req.method === "POST") {
      const body = await req.json();
      const { email, password, fullName } = body || {};

      if (!email || !password || !fullName) {
        return new Response(JSON.stringify({ error: "Email, password and full name are required." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const authHeader = req.headers.get("Authorization") ?? "";
      const anonKey = authHeader.replace("Bearer ", "").trim();

      const admin = createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      // Check if any moderator already exists.
      const { data: existingMods, error: countErr } = await admin
        .from("profiles")
        .select("id")
        .eq("role", "moderator")
        .limit(1);
      if (countErr) throw countErr;

      if (existingMods && existingMods.length > 0) {
        // Already provisioned. Only the moderator themselves can provision another.
        const userClient = createClient(supabaseUrl, anonKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        const { data: caller } = await userClient.auth.getUser();
        const callerId = caller?.user?.id;
        if (!callerId) {
          return new Response(JSON.stringify({ error: "Moderator already exists. Sign in as moderator." }), {
            status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const { data: prof } = await admin.from("profiles").select("role").eq("id", callerId).maybeSingle();
        if (prof?.role !== "moderator") {
          return new Response(JSON.stringify({ error: "Only an existing moderator can provision another." }), {
            status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }
      // First-time bootstrap: no moderator exists yet. This endpoint is single-use.

      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
        app_metadata: { role: "moderator" },
      });
      if (error) throw error;

      // Ensure profile row has moderator role + active.
      await admin.from("profiles")
        .upsert({ id: data.user.id, full_name: fullName, role: "moderator", active: true });

      return new Response(JSON.stringify({ success: true, id: data.user.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
