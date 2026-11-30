import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Issue, IssueStatus } from "@/lib/types";
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from "@/lib/types";
import { IssueTable } from "@/components/IssueList";
import { AdminIssueDrawer } from "@/components/AdminIssueDrawer";
import { EmptyState } from "@/components/Feedback";

export function AdminIssuesView({
  issues,
  loading,
  refresh,
  title,
  description,
  statuses,
}: {
  issues: Issue[];
  loading: boolean;
  refresh: () => void;
  title: string;
  description: string;
  statuses?: IssueStatus[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<IssueStatus | "">("");
  const [selected, setSelected] = useState<Issue | null>(null);

  const allowedStatuses = useMemo(() => statuses ?? ISSUE_STATUSES, [statuses]);

  const filtered = issues.filter((i) => {
    if (!allowedStatuses.includes(i.status)) return false;
    const matchesSearch =
      !search ||
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.report_id.toLowerCase().includes(search.toLowerCase()) ||
      i.address.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !category || i.category === category;
    const matchesStatus = !status || i.status === status;
    return matchesSearch && matchesCat && matchesStatus;
  });

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="ci-input pl-9" placeholder="Search title, report ID or address" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="ci-input sm:w-52" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {ISSUE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="ci-input sm:w-44" value={status} onChange={(e) => setStatus(e.target.value as IssueStatus | "")}>
          <option value="">All statuses</option>
          {allowedStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">Loading issues...</p>
      ) : filtered.length === 0 ? (
        <EmptyState title="No issues found" description="No reports match your filters." />
      ) : (
        <IssueTable issues={filtered} onOpen={setSelected} />
      )}

      {selected && (
        <AdminIssueDrawer issue={selected} onClose={() => setSelected(null)} onUpdated={refresh} />
      )}
    </div>
  );
}
