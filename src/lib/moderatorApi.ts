import { supabase } from "@/lib/supabase";

const FN_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

async function callEdge(slug: string, body: unknown, requireAuth = true) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (requireAuth) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error("Not authenticated.");
    headers["Authorization"] = `Bearer ${token}`;
  } else {
    headers["Authorization"] = `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`;
  }
  const res = await fetch(`${FN_BASE}/${slug}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((json as any)?.error ?? `Request failed (${res.status})`);
  }
  return json;
}

export interface AdminAccount {
  id: string;
  full_name: string;
  role: string;
  active: boolean;
  created_at: string;
  email: string | null;
}

export const moderatorApi = {
  async bootstrapModerator(email: string, password: string, fullName: string) {
    return callEdge("moderator-setup", { email, password, fullName }, false);
  },
  async listAdmins(): Promise<{ admins: AdminAccount[] }> {
    return callEdge("admin-management", { action: "list" }, true) as Promise<{ admins: AdminAccount[] }>;
  },
  async createAdmin(email: string, fullName: string): Promise<{ success: boolean; id: string; email: string; tempPassword: string }> {
    return callEdge("admin-management", { action: "create_admin", email, fullName }, true);
  },
  async setActive(adminId: string, active: boolean) {
    return callEdge("admin-management", { action: "set_active", adminId, active }, true);
  },
  async revoke(adminId: string) {
    return callEdge("admin-management", { action: "reset_invite", adminId }, true);
  },
};
