import { useEffect, useState } from "react";
import { Plus, ShieldCheck, UserCheck, UserX, Ban, Copy, Check, RefreshCw } from "lucide-react";
import { moderatorApi, type AdminAccount } from "@/lib/moderatorApi";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { Alert, EmptyState, Spinner } from "@/components/Feedback";

interface CreatedAdmin {
  email: string;
  tempPassword: string;
  fullName: string;
}

export function ModeratorAdminsPage() {
  const [loading, setLoading] = useState(true);
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<CreatedAdmin | null>(null);
  const [copied, setCopied] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const { admins } = await moderatorApi.listAdmins();
      setAdmins(admins);
    } catch (err) {
      setError((err as Error).message);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !email.trim()) { setError("Full name and email are required."); return; }
    setCreating(true);
    try {
      const res = await moderatorApi.createAdmin(email.trim(), fullName.trim());
      setCreated({ email: res.email, tempPassword: res.tempPassword, fullName: fullName.trim() });
      setFullName(""); setEmail(""); setShowForm(false);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
    setCreating(false);
  }

  async function toggleActive(a: AdminAccount) {
    setActingId(a.id);
    try {
      await moderatorApi.setActive(a.id, !a.active);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
    setActingId(null);
  }

  async function revoke(a: AdminAccount) {
    if (!confirm(`Revoke admin access for ${a.full_name}? They will be demoted to a resident and banned from signing in.`)) return;
    setActingId(a.id);
    try {
      await moderatorApi.revoke(a.id);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
    setActingId(null);
  }

  function copyInvite() {
    if (!created) return;
    const text = `Community Insight Hub — Admin account\nEmail: ${created.email}\nTemporary password: ${created.tempPassword}\nSign in at: ${window.location.origin}/#/login\nPlease change your password after first login.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <DashboardShell active="/moderator/admins">
      <PageHeader
        title="Admin accounts"
        description="Create, activate, deactivate and revoke admin access."
        action={
          <div className="flex gap-2">
            <button onClick={load} className="ci-btn-secondary"><RefreshCw className="h-4 w-4" /> Refresh</button>
            <button onClick={() => { setShowForm((s) => !s); setError(null); }} className="ci-btn-primary"><Plus className="h-4 w-4" /> New admin</button>
          </div>
        }
      />

      {showForm && (
        <div className="ci-card mb-6 p-5">
          <h3 className="text-base font-semibold text-slate-900">Create admin account</h3>
          <p className="mt-1 text-sm text-slate-500">A temporary password is generated. Share it securely with the new admin.</p>
          <form onSubmit={handleCreate} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="ci-label" htmlFor="adName">Full name</label>
              <input id="adName" className="ci-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <label className="ci-label" htmlFor="adEmail">Email</label>
              <input id="adEmail" type="email" className="ci-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="ci-btn-secondary">Cancel</button>
              <button type="submit" disabled={creating} className="ci-btn-primary">{creating ? <Spinner className="h-4 w-4" /> : "Create admin"}</button>
            </div>
          </form>
        </div>
      )}

      {created && (
        <div className="ci-card mb-6 border-emerald-200 bg-emerald-50 p-5">
          <h3 className="text-base font-semibold text-emerald-900">Admin account created</h3>
          <p className="mt-1 text-sm font-semibold text-emerald-900">This temporary password is shown only once. Copy it now and share it securely with the new admin.</p>
          <div className="mt-3 rounded-lg bg-white p-4 font-mono text-sm text-slate-800">
            <p>Name: {created.fullName}</p>
            <p>Email: {created.email}</p>
            <p>Temporary password: {created.tempPassword}</p>
          </div>
          <p className="mt-2 text-xs text-emerald-700">The admin can sign in with these credentials. There is no forced password change on first login.</p>
          <div className="mt-3 flex gap-2">
            <button onClick={copyInvite} className="ci-btn-primary">
              {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy invitation</>}
            </button>
            <button onClick={() => setCreated(null)} className="ci-btn-secondary">Dismiss</button>
          </div>
        </div>
      )}

      {error && <div className="mb-4"><Alert type="error" message={error} /></div>}

      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : admins.length === 0 ? (
        <EmptyState icon={<ShieldCheck className="h-10 w-10" />} title="No admin accounts" description="Create the first admin account to manage community issues." />
      ) : (
        <div className="ci-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Admin</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Created</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
                          {a.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{a.full_name}</p>
                          <p className="text-xs text-slate-500">{a.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`ci-badge ${a.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {a.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{new Date(a.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => toggleActive(a)}
                          disabled={actingId === a.id}
                          className="ci-btn-ghost !px-2.5 !py-1.5 text-xs"
                          title={a.active ? "Deactivate" : "Activate"}
                        >
                          {a.active ? <><UserX className="h-3.5 w-3.5" /> Deactivate</> : <><UserCheck className="h-3.5 w-3.5" /> Activate</>}
                        </button>
                        <button
                          onClick={() => revoke(a)}
                          disabled={actingId === a.id}
                          className="ci-btn-ghost !px-2.5 !py-1.5 text-xs text-red-600 hover:bg-red-50"
                          title="Revoke admin access"
                        >
                          <Ban className="h-3.5 w-3.5" /> Revoke
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
