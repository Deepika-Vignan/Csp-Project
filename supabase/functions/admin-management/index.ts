import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ModAction {
  action: "create_admin" | "set_active" | "reset_invite" | "list";
  email?: string;
  fullName?: string;
  adminId?: string;
  active?: boolean;
}

// Generate a strong, random temporary password that satisfies Supabase Auth's
// password policy: 12+ chars with mixed case, digits and symbols.
function generateTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%^&*";
  const all = upper + lower + digits + symbols;
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  let out = "";
  // Guarantee at least one of each class.
  out += upper[bytes[0] % upper.length];
  out += lower[bytes[1] % lower.length];
  out += digits[bytes[2] % digits.length];
  out += symbols[bytes[3] % symbols.length];
  for (let i = 4; i < bytes.length; i++) {
    out += all[bytes[i] % all.length];
  }
  // Shuffle so the guaranteed classes aren't always first.
  const arr = out.split("");
  const shuffleBytes = crypto.getRandomValues(new Uint8Array(arr.length));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = shuffleBytes[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
}

// Decode a JWT payload (no signature verification — the Supabase gateway
// already verifies the signature because verify_jwt = true for this function).
function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization") ?? "";
    const userJwt = authHeader.replace("Bearer ", "").trim();

    if (!userJwt) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // The gateway has already verified the JWT signature (verify_jwt = true).
    // Decode the payload to read the caller's id and trusted app_metadata role.
    const payload = decodeJwtPayload(userJwt);
    const callerId = (payload?.sub as string | undefined) ?? null;
    const callerRole = (payload?.app_metadata as Record<string, unknown> | undefined)?.role as string | undefined;
    if (!callerId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Authorize using the trusted, user-immutable app_metadata role from the JWT.
    // Cross-check with the profile row (service_role bypasses RLS) for defense in depth.
    const { data: callerProfile } = await admin.from("profiles")
      .select("role").eq("id", callerId).maybeSingle();
    const authorizedRole = callerRole === "moderator" && callerProfile?.role === "moderator"
      ? "moderator"
      : null;
    if (authorizedRole !== "moderator") {
      return new Response(JSON.stringify({ error: "Forbidden: moderator only." }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as ModAction;
    const action = body?.action;

    if (action === "list") {
      const { data, error } = await admin.from("profiles")
        .select("id, full_name, role, active, created_at")
        .eq("role", "admin")
        .order("created_at", { ascending: false });
      if (error) throw error;
      // Attach email from auth admin API.
      const enriched = await Promise.all((data || []).map(async (p) => {
        const { data: u } = await admin.auth.admin.getUserById(p.id);
        return { ...p, email: u?.user?.email ?? null };
      }));
      return new Response(JSON.stringify({ admins: enriched }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "create_admin") {
      const { email, fullName } = body;
      if (!email || !fullName) {
        return new Response(JSON.stringify({ error: "Email and full name required." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      // Generate a strong, random temporary password server-side. It is shown to
      // the moderator once so they can share it securely with the new admin.
      // (First-login forced password change is not enforced by Supabase Auth.)
      const tempPassword = generateTempPassword();
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: { full_name: fullName },
        app_metadata: { role: "admin" },
      });
      if (error) throw error;
      await admin.from("profiles")
        .upsert({ id: data.user.id, full_name: fullName, role: "admin", active: true });
      return new Response(JSON.stringify({
        success: true, id: data.user.id, email, tempPassword,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "set_active") {
      const { adminId, active } = body;
      if (!adminId) {
        return new Response(JSON.stringify({ error: "adminId required." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { error } = await admin.from("profiles")
        .update({ active: !!active }).eq("id", adminId).eq("role", "admin");
      if (error) throw error;
      // Ban/unban the auth user so deactivated admins cannot sign in.
      await admin.auth.admin.updateUserById(adminId, {
        ban_duration: active ? "none" : "876000h",
      });
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "reset_invite") {
      // Revoke admin: set role back to resident and ban the user.
      const { adminId } = body;
      if (!adminId) {
        return new Response(JSON.stringify({ error: "adminId required." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { error: pErr } = await admin.from("profiles")
        .update({ role: "resident", active: false }).eq("id", adminId).eq("role", "admin");
      if (pErr) throw pErr;
      // Update app_metadata role to resident and ban.
      await admin.auth.admin.updateUserById(adminId, {
        app_metadata: { role: "resident" },
        ban_duration: "876000h",
      });
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
