import { ClipboardList, Eye } from "lucide-react";
import type { Issue } from "@/lib/types";
import { StatusBadge, SeverityBadge } from "@/components/Badges";

export function IssueCard({ issue, onOpen }: { issue: Issue; onOpen: () => void }) {
  return (
    <div className="ci-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{issue.report_id}</p>
          <h3 className="mt-0.5 truncate text-sm font-semibold text-slate-900">{issue.title}</h3>
        </div>
        <StatusBadge status={issue.status} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-slate-500">{issue.description}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="ci-badge bg-slate-100 text-slate-600">{issue.category}</span>
        <SeverityBadge severity={issue.severity} />
        <span>· {issue.locality}</span>
        <span>· {new Date(issue.created_at).toLocaleDateString()}</span>
      </div>
      <div className="mt-3 flex justify-end">
        <button onClick={onOpen} className="ci-btn-ghost !px-3 !py-1.5 text-xs">
          <Eye className="h-3.5 w-3.5" /> View details
        </button>
      </div>
    </div>
  );
}

export function IssueTable({ issues, onOpen }: { issues: Issue[]; onOpen: (i: Issue) => void }) {
  return (
    <div className="ci-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">Report ID</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">Title</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">Category</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">Severity</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {issues.map((i) => (
              <tr key={i.id} className="cursor-pointer hover:bg-slate-50" onClick={() => onOpen(i)}>
                <td className="px-4 py-3 font-medium text-blue-700">{i.report_id}</td>
                <td className="px-4 py-3 text-slate-800">{i.title}</td>
                <td className="px-4 py-3 text-slate-600">{i.category}</td>
                <td className="px-4 py-3"><SeverityBadge severity={i.severity} /></td>
                <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                <td className="px-4 py-3 text-slate-500">{new Date(i.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function IssueThumbnail({ path, alt }: { path: string | null; alt: string }) {
  if (!path) return <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-100 text-slate-300"><ClipboardList className="h-4 w-4" /></div>;
  const url = path.startsWith("http") ? path : "";
  if (url) return <img src={url} alt={alt} className="h-8 w-8 rounded object-cover" />;
  return <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-100 text-slate-300"><ClipboardList className="h-4 w-4" /></div>;
}
