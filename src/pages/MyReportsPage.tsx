import { useEffect, useState } from "react";
import { ListChecks, FilePlus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "@/lib/router";
import type { Issue, IssueStatus } from "@/lib/types";
import { ISSUE_STATUSES } from "@/lib/types";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { IssueCard } from "@/components/IssueList";
import { IssueDetailDrawer } from "@/components/IssueDetailDrawer";
import { EmptyState, Spinner } from "@/components/Feedback";

export function MyReportsPage() {
  const { navigate } = useRouter();
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [filter, setFilter] = useState<IssueStatus | "All">("All");
  const [selected, setSelected] = useState<Issue | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("issues")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) console.error(error.message);
      setIssues((data as Issue[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = filter === "All" ? issues : issues.filter((i) => i.status === filter);

  return (
    <DashboardShell active="/resident/my-reports">
      <PageHeader
        title="My reports"
        description="All the issues you have submitted."
        action={<button onClick={() => navigate("/resident/report")} className="ci-btn-primary"><FilePlus className="h-4 w-4" /> New report</button>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {(["All", ...ISSUE_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === s ? "bg-blue-700 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="h-10 w-10" />}
          title="No reports found"
          description={filter === "All" ? "You haven't submitted any reports yet." : `No ${filter.toLowerCase()} reports.`}
          action={<button onClick={() => navigate("/resident/report")} className="ci-btn-primary"><FilePlus className="h-4 w-4" /> Report an issue</button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((i) => <IssueCard key={i.id} issue={i} onOpen={() => setSelected(i)} />)}
        </div>
      )}

      {selected && <IssueDetailDrawer issue={selected} onClose={() => setSelected(null)} />}
    </DashboardShell>
  );
}
