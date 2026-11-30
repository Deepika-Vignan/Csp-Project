import { useState } from "react";
import { Megaphone, ShieldCheck, ClipboardList, ArrowRight, Users, MapPin } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "@/lib/router";
import { COMMUNITY } from "@/lib/types";
import { Alert, Spinner } from "@/components/Feedback";

export function LandingPage() {
  const { navigate } = useRouter();

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 font-bold text-white">CI</div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-900">Community Insight Hub</div>
              <div className="text-xs text-slate-500">{COMMUNITY.name}, {COMMUNITY.city}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/login")} className="ci-btn-ghost">Sign in</button>
            <button onClick={() => navigate("/register")} className="ci-btn-primary">Get started</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-100 ring-1 ring-blue-400/30">
              <MapPin className="h-3.5 w-3.5" /> {COMMUNITY.name}, {COMMUNITY.state}
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Report local issues.<br />Track them to resolution.
            </h1>
            <p className="mt-4 max-w-lg text-base text-blue-100 sm:text-lg">
              A transparent platform where residents raise community problems — roads, water, electricity, sanitation and more — and administrators respond, update and resolve them.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => navigate("/register")} className="ci-btn bg-white text-blue-800 hover:bg-blue-50 focus:ring-white">
                Report an issue <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={() => navigate("/login")} className="ci-btn border border-blue-400/40 text-white hover:bg-blue-700/50 focus:ring-white">
                Sign in
              </button>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              <FeatureCard icon={<ClipboardList className="h-6 w-6" />} title="Report issues" desc="Submit with photos, category and severity." />
              <FeatureCard icon={<ShieldCheck className="h-6 w-6" />} title="Track progress" desc="Follow status from submission to resolution." />
              <FeatureCard icon={<Megaphone className="h-6 w-6" />} title="Stay informed" desc="Read community announcements from admins." />
              <FeatureCard icon={<Users className="h-6 w-6" />} title="Managed locally" desc="Admins review and act on every report." />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">How it works</h2>
          <p className="mt-2 text-slate-500">Three simple steps from reporting to resolution.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Step n="1" title="Register as a resident" desc="Create your account with name, email and password." />
          <Step n="2" title="Submit your report" desc="Describe the issue, pick a category, add a photo and location." />
          <Step n="3" title="Track to resolution" desc="Watch status updates and admin remarks in real time." />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-50">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Make your community better</h2>
          <p className="mt-2 text-slate-600">Join {COMMUNITY.name} residents reporting and resolving local issues.</p>
          <button onClick={() => navigate("/register")} className="ci-btn-primary mt-6">
            Create your account <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-slate-500 sm:px-6">
          Community Insight Hub — {COMMUNITY.name}, {COMMUNITY.city}, {COMMUNITY.state}
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/30 text-white">{icon}</div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="mt-1 text-xs text-blue-100">{desc}</p>
    </div>
  );
}

function Step({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="ci-card p-6">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-700 font-bold text-white">{n}</div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-500">{desc}</p>
    </div>
  );
}

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { signIn, signUp } = useAuth();
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await signIn(email.trim(), password);
        if (error) {
          setError(error);
          setLoading(false);
          return;
        }
      } else {
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          setLoading(false);
          return;
        }
        const { error } = await signUp(fullName.trim(), email.trim(), password, phone.trim() || undefined);
        if (error) {
          setError(error);
          setLoading(false);
          return;
        }
      }
      // Auth state change will route the user.
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2.5 px-4 py-3.5 sm:px-6">
          <button onClick={() => navigate("/")} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 font-bold text-white">CI</div>
            <span className="text-sm font-bold text-slate-900">Community Insight Hub</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="ci-card p-7">
            <h1 className="text-xl font-bold text-slate-900">
              {mode === "login" ? "Welcome back" : "Create your resident account"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {mode === "login" ? "Sign in to manage your reports." : "Join to report and track community issues."}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === "register" && (
                <div>
                  <label className="ci-label" htmlFor="fullName">Full name</label>
                  <input id="fullName" className="ci-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" />
                </div>
              )}
              <div>
                <label className="ci-label" htmlFor="email">Email</label>
                <input id="email" type="email" className="ci-input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
              </div>
              <div>
                <label className="ci-label" htmlFor="password">Password</label>
                <input id="password" type="password" className="ci-input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={mode === "login" ? "current-password" : "new-password"} />
              </div>
              {mode === "register" && (
                <div>
                  <label className="ci-label" htmlFor="phone">Phone (optional)</label>
                  <input id="phone" className="ci-input" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                </div>
              )}

              {error && <Alert type="error" message={error} />}

              <button type="submit" disabled={loading} className="ci-btn-primary w-full">
                {loading ? <Spinner className="h-4 w-4" /> : (mode === "login" ? "Sign in" : "Create account")}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-500">
              {mode === "login" ? (
                <>No account? <button onClick={() => navigate("/register")} className="font-semibold text-blue-700 hover:underline">Register</button></>
              ) : (
                <>Already have one? <button onClick={() => navigate("/login")} className="font-semibold text-blue-700 hover:underline">Sign in</button></>
              )}
            </p>
          </div>

          {mode === "login" && (
            <p className="mt-4 text-center text-xs text-slate-400">
              Moderator or Admin? Sign in here with your authorized account.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
