import { useEffect, useState } from "react";
import {
  BarChart3, Users, Hourglass, Loader, CheckCircle2, ClipboardList,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useIssues, computeStats } from "@/lib/useIssues";
import {
  ISSUE_CATEGORIES, ISSUE_STATUSES, SEVERITY_LEVELS, LOCALITIES,
} from "@/lib/types";
import type { Issue } from "@/lib/types";
import { DashboardShell, PageHeader, StatCard } from "@/components/DashboardShell";
import { Spinner } from "@/components/Feedback";
import { VerticalBarChart, HorizontalBarChart, DonutChart, ScatterDotPlot } from "@/components/Charts";

const STATUS_COLORS: Record<string, string> = {
  "Submitted": "#64748b",
  "Under Review": "#f59e0b",
  "In Progress": "#3b82f6",
  "Resolved": "#10b981",
  "Rejected": "#ef4444",
  "Reopened": "#a855f7",
};

const SEVERITY_COLORS: Record<string, string> = {
  Low: "#94a3b8",
  Medium: "#eab308",
  High: "#f97316",
  Critical: "#dc2626",
};

const CATEGORY_COLOR = "#1d4ed8";
const LOCALITY_COLOR = "#0ea5e9";

export function AdminStatsPage() {
  const { issues, loading } = useIssues();
  const [residentCount, setResidentCount] = useState(0);

  useEffect(() => {
    (async () => {
      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "resident");
      setResidentCount(count ?? 0);
    })();
  }, []);

  const stats = computeStats(issues);

  const byCategory: Record<string, number> = {};
  ISSUE_CATEGORIES.forEach((c) => { byCategory[c] = 0; });
  issues.forEach((i) => { byCategory[i.category] = (byCategory[i.category] ?? 0) + 1; });

  const byStatus: Record<string, number> = {};
  ISSUE_STATUSES.forEach((s) => { byStatus[s] = 0; });
  issues.forEach((i: Issue) => { byStatus[i.status] = (byStatus[i.status] ?? 0) + 1; });

  const bySeverity: Record<string, number> = {};
  SEVERITY_LEVELS.forEach((s) => { bySeverity[s] = 0; });
  issues.forEach((i) => { bySeverity[i.severity] = (bySeverity[i.severity] ?? 0) + 1; });

  const byLocality: Record<string, number> = {};
  LOCALITIES.forEach((l) => { byLocality[l] = 0; });
  issues.forEach((i) => { byLocality[i.locality] = (byLocality[i.locality] ?? 0) + 1; });

  const categoryData = ISSUE_CATEGORIES.map((c) => ({ label: c, value: byCategory[c], color: CATEGORY_COLOR }));
  const statusData = ISSUE_STATUSES.map((s) => ({ label: s, value: byStatus[s], color: STATUS_COLORS[s] }));
  const severityData = SEVERITY_LEVELS.map((s) => ({ label: s, value: bySeverity[s], color: SEVERITY_COLORS[s] }));
  const localityData = LOCALITIES.map((l) => ({ label: l, value: byLocality[l], color: LOCALITY_COLOR }));

  return (
    <DashboardShell active="/admin/stats">
      <PageHeader title="Reports & statistics" description="Data-driven view of community reporting activity." />
      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : (
        <>
          {/* KPI summary cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Total reports" value={stats.total} icon={<ClipboardList className="h-5 w-5" />} tone="blue" />
            <StatCard label="Total residents" value={residentCount} icon={<Users className="h-5 w-5" />} tone="purple" />
            <StatCard label="Pending" value={stats.submitted} icon={<Hourglass className="h-5 w-5" />} tone="slate" />
            <StatCard label="Under review" value={stats.review} icon={<Loader className="h-5 w-5" />} tone="amber" />
            <StatCard label="In progress" value={stats.inProgress} icon={<Loader className="h-5 w-5" />} tone="purple" />
            <StatCard label="Resolved" value={stats.resolved} icon={<CheckCircle2 className="h-5 w-5" />} tone="emerald" />
          </div>

          {/* Status donut + Severity bars */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="ci-card p-5">
              <div className="mb-1 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-700" />
                <h2 className="text-base font-semibold text-slate-800">Issue status distribution</h2>
              </div>
              <p className="mb-4 text-xs text-slate-400">Count and share of reports by current status.</p>
              <DonutChart data={statusData} />
            </div>

            <div className="ci-card p-5">
              <div className="mb-1 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-700" />
                <h2 className="text-base font-semibold text-slate-800">Reports by severity</h2>
              </div>
              <p className="mb-4 text-xs text-slate-400">Comparison of Low, Medium, High and Critical reports.</p>
              <VerticalBarChart data={severityData} height={300} color={CATEGORY_COLOR} />
            </div>
          </div>

          {/* Category bars */}
          <div className="mt-6 ci-card p-5">
            <div className="mb-1 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-800">Reports by category</h2>
            </div>
            <p className="mb-4 text-xs text-slate-400">Number of reports submitted in each issue category.</p>
            <ScatterDotPlot data={categoryData} height={340} color={CATEGORY_COLOR} />
          </div>

          {/* Locality analysis */}
          <div className="mt-6 ci-card p-5">
            <div className="mb-1 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-800">Locality analysis</h2>
            </div>
            <p className="mb-4 text-xs text-slate-400">Reports submitted from different localities.</p>
            <HorizontalBarChart data={localityData} color={LOCALITY_COLOR} />
          </div>
        </>
      )}
    </DashboardShell>
  );
}
