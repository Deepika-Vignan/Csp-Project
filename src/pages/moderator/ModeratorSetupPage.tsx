import { useState } from "react";
import { ShieldCheck, ArrowLeft, CheckCircle2 } from "lucide-react";
import { moderatorApi } from "@/lib/moderatorApi";
import { useRouter } from "@/lib/router";
import { Alert, Spinner } from "@/components/Feedback";

export function ModeratorSetupPage() {
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    try {
      await moderatorApi.bootstrapModerator(email.trim(), password, fullName.trim());
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setLoading(false);
  }

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="ci-card max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Moderator account created</h1>
          <p className="mt-2 text-sm text-slate-500">You can now sign in with your moderator credentials.</p>
          <button onClick={() => navigate("/login")} className="ci-btn-primary mt-6 w-full">Go to sign in</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <button onClick={() => navigate("/")} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </button>
        <div className="ci-card p-7">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Moderator setup</h1>
              <p className="text-xs text-slate-500">Initial platform provisioning — available once.</p>
            </div>
          </div>
          <p className="mb-5 rounded-lg bg-blue-50 px-3.5 py-2.5 text-sm text-blue-800">
            This page creates the first Moderator account that manages all Admin accounts. It only works when no moderator exists yet.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="ci-label" htmlFor="mName">Full name</label>
              <input id="mName" className="ci-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <label className="ci-label" htmlFor="mEmail">Email</label>
              <input id="mEmail" type="email" className="ci-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="ci-label" htmlFor="mPass">Password</label>
              <input id="mPass" type="password" className="ci-input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>
            {error && <Alert type="error" message={error} />}
            <button type="submit" disabled={loading} className="ci-btn-primary w-full">
              {loading ? <Spinner className="h-4 w-4" /> : "Create moderator account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
