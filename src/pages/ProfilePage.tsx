import { useState } from "react";
import { Save, User as UserIcon, Mail, Phone, Shield } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { Alert, Spinner } from "@/components/Feedback";

export function ProfilePage({ basePath }: { basePath: string }) {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setSuccess(false); setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), phone: phone.trim() || null })
      .eq("id", profile!.id);
    if (error) setError(error.message);
    else { await refreshProfile(); setSuccess(true); }
    setLoading(false);
  }

  const roleLabel = profile?.role === "moderator" ? "Moderator" : profile?.role === "admin" ? "Admin" : "Resident";

  return (
    <DashboardShell active={`${basePath}/profile`}>
      <PageHeader title="My profile" description="Manage your account details." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="ci-card p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
              {profile?.full_name?.charAt(0).toUpperCase() ?? "?"}
            </div>
            <h2 className="mt-3 text-lg font-bold text-slate-900">{profile?.full_name}</h2>
            <span className="mt-1 ci-badge bg-blue-50 text-blue-700">{roleLabel}</span>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-slate-400" /> {profile && (profile as any).email ? (profile as any).email : "—"}</div>
            <div className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 text-slate-400" /> {profile?.phone || "Not set"}</div>
            <div className="flex items-center gap-2 text-slate-600"><Shield className="h-4 w-4 text-slate-400" /> Joined {profile && new Date(profile.created_at).toLocaleDateString()}</div>
          </dl>
        </div>

        <div className="ci-card p-6 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">Edit details</h3>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div>
              <label className="ci-label" htmlFor="fullName"><UserIcon className="mr-1 inline h-3.5 w-3.5" /> Full name</label>
              <input id="fullName" className="ci-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <label className="ci-label" htmlFor="phoneProf"><Phone className="mr-1 inline h-3.5 w-3.5" /> Phone (optional)</label>
              <input id="phoneProf" className="ci-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            {error && <Alert type="error" message={error} />}
            {success && <Alert type="success" message="Profile updated successfully." />}
            <div className="flex justify-end">
              <button type="submit" disabled={loading} className="ci-btn-primary">
                {loading ? <Spinner className="h-4 w-4" /> : <><Save className="h-4 w-4" /> Save changes</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}
