import { useState } from "react";
import { ClipboardList, Hourglass, Loader, CheckCircle2, Users, BarChart3, ArrowRight } from "lucide-react";
import { useIssues, computeStats } from "@/lib/useIssues";
import { useRouter } from "@/lib/router";
import { DashboardShell, PageHeader, StatCard } from "@/components/DashboardShell";
import { IssueTable } from "@/components/IssueList";
import { AdminIssueDrawer } from "@/components/AdminIssueDrawer";
import { Spinner } from "@/components/Feedback";
import type { Issue } from "@/lib/types";

export function AdminDashboard() {
  const { issues, loading, refresh } = useIssues();
  const { navigate } = useRouter();
  const [selected, setSelected] = useState<Issue | null>(null);
  const stats = computeStats(issues);

  return (
    <DashboardShell active="/admin">
      <PageHeader title="Admin dashboard" description="Overview of community reports and activity." />
      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Total reports" value={stats.total} icon={<ClipboardList className="h-5 w-5" />} tone="blue" />
            <StatCard label="Pending" value={stats.submitted} icon={<Hourglass className="h-5 w-5" />} tone="slate" />
            <StatCard label="Under review" value={stats.review} icon={<Loader className="h-5 w-5" />} tone="amber" />
            <StatCard label="In progress" value={stats.inProgress} icon={<Loader className="h-5 w-5" />} tone="purple" />
            <StatCard label="Resolved" value={stats.resolved} icon={<CheckCircle2 className="h-5 w-5" />} tone="emerald" />
            <StatCard label="Rejected" value={stats.rejected} icon={<ClipboardList className="h-5 w-5" />} tone="red" />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="ci-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-800">Recent issues</h2>
                <button onClick={() => navigate("/admin/issues")} className="text-sm font-semibold text-blue-700 hover:underline">
                  View all <ArrowRight className="inline h-3.5 w-3.5" />
                </button>
              </div>
              {issues.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No reports yet.</p>
              ) : (
                <IssueTable issues={issues.slice(0, 5)} onOpen={setSelected} />
              )}
            </div>

            <div className="ci-card p-5">
              <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-800">
                <BarChart3 className="h-5 w-5 text-blue-700" /> Quick links
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <LinkCard label="Pending issues" to="/admin/pending" icon={<Hourglass className="h-5 w-5" />} count={stats.submitted} />
                <LinkCard label="Resolved issues" to="/admin/resolved" icon={<CheckCircle2 className="h-5 w-5" />} count={stats.resolved} />
                <LinkCard label="All issues" to="/admin/issues" icon={<ClipboardList className="h-5 w-5" />} count={stats.total} />
                <LinkCard label="Residents" to="/admin/residents" icon={<Users className="h-5 w-5" />} />
              </div>
            </div>
          </div>
        </>
      )}

      {selected && (
        <AdminIssueDrawer issue={selected} onClose={() => setSelected(null)} onUpdated={refresh} />
      )}
    </DashboardShell>
  );
}

function LinkCard({ label, to, icon, count }: { label: string; to: string; icon: React.ReactNode; count?: number }) {
  const { navigate } = useRouter();
  return (
    <button onClick={() => navigate(to)} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-blue-300 hover:bg-blue-50">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm">{icon}</div>
        <span className="text-sm font-semibold text-slate-700">{label}</span>
      </div>
      {count !== undefined && <span className="text-sm font-bold text-slate-900">{count}</span>}
    </button>
  );
}
