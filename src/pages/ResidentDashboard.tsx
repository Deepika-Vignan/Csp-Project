import { useEffect, useState } from "react";
import { ClipboardList, FilePlus, Hourglass, CheckCircle2, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useRouter } from "@/lib/router";
import type { Issue } from "@/lib/types";
import { DashboardShell, PageHeader, StatCard } from "@/components/DashboardShell";
import { IssueCard } from "@/components/IssueList";
import { IssueDetailDrawer } from "@/components/IssueDetailDrawer";
import { EmptyState, Spinner } from "@/components/Feedback";

export function ResidentDashboard() {
  const { profile } = useAuth();
  const { navigate } = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, submitted: 0, review: 0, resolved: 0 });
  const [recent, setRecent] = useState<Issue[]>([]);
  const [selected, setSelected] = useState<Issue | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("issues")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) { console.error(error.message); setLoading(false); return; }
      const mine = (data as Issue[]) ?? [];
      setRecent(mine.slice(0, 4));
      setStats({
        total: mine.length,
        submitted: mine.filter((i) => i.status === "Submitted").length,
        review: mine.filter((i) => i.status === "Under Review" || i.status === "In Progress").length,
        resolved: mine.filter((i) => i.status === "Resolved").length,
      });
      setLoading(false);
    })();
  }, []);

  return (
    <DashboardShell active="/resident">
      <PageHeader
        title={`Hello, ${profile?.full_name?.split(" ")[0] ?? "Resident"}`}
        description="Your community issue reporting overview."
        action={<button onClick={() => navigate("/resident/report")} className="ci-btn-primary"><FilePlus className="h-4 w-4" /> New report</button>}
      />

      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total reports" value={stats.total} icon={<ClipboardList className="h-5 w-5" />} tone="blue" />
            <StatCard label="Pending" value={stats.submitted} icon={<Hourglass className="h-5 w-5" />} tone="slate" />
            <StatCard label="Under review / in progress" value={stats.review} icon={<Hourglass className="h-5 w-5" />} tone="amber" />
            <StatCard label="Resolved" value={stats.resolved} icon={<CheckCircle2 className="h-5 w-5" />} tone="emerald" />
          </div>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-800">Recent reports</h2>
              <button onClick={() => navigate("/resident/my-reports")} className="text-sm font-semibold text-blue-700 hover:underline">
                View all <ArrowRight className="inline h-3.5 w-3.5" />
              </button>
            </div>
            {recent.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-10 w-10" />}
                title="No reports yet"
                description="Submit your first community issue report."
                action={<button onClick={() => navigate("/resident/report")} className="ci-btn-primary"><FilePlus className="h-4 w-4" /> Report an issue</button>}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {recent.map((i) => <IssueCard key={i.id} issue={i} onOpen={() => setSelected(i)} />)}
              </div>
            )}
          </div>
        </>
      )}

      {selected && <IssueDetailDrawer issue={selected} onClose={() => setSelected(null)} />}
    </DashboardShell>
  );
}
