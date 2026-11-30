import { useEffect, useState } from "react";
import { ClipboardList, Search } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Issue } from "@/lib/types";
import { ISSUE_CATEGORIES } from "@/lib/types";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { IssueCard } from "@/components/IssueList";
import { IssueDetailDrawer } from "@/components/IssueDetailDrawer";
import { EmptyState, Spinner } from "@/components/Feedback";

export function CommunityIssuesPage() {
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState<Issue | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("issues")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) console.error(error.message);
      // Residents can see only their own issues per RLS. "Community Issues"
      // here aggregates what's visible to them.
      setIssues((data as Issue[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = issues.filter((i) => {
    const matchesSearch =
      !search ||
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.report_id.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !category || i.category === category;
    return matchesSearch && matchesCat;
  });

  return (
    <DashboardShell active="/resident/issues">
      <PageHeader title="Community issues" description="Browse reports across the community." />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="ci-input pl-9" placeholder="Search by title or report ID" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="ci-input sm:w-56" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {ISSUE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<ClipboardList className="h-10 w-10" />} title="No issues found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((i) => <IssueCard key={i.id} issue={i} onOpen={() => setSelected(i)} />)}
        </div>
      )}

      {selected && <IssueDetailDrawer issue={selected} onClose={() => setSelected(null)} />}
    </DashboardShell>
  );
}
