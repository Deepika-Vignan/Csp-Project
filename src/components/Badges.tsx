import type { IssueStatus } from "@/lib/types";

const STATUS_STYLES: Record<IssueStatus, string> = {
  "Submitted": "bg-slate-100 text-slate-700",
  "Under Review": "bg-amber-100 text-amber-800",
  "In Progress": "bg-blue-100 text-blue-800",
  "Resolved": "bg-emerald-100 text-emerald-800",
  "Rejected": "bg-red-100 text-red-700",
  "Reopened": "bg-purple-100 text-purple-800",
};

export function StatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span className={`ci-badge ${STATUS_STYLES[status] ?? "bg-slate-100 text-slate-700"}`}>
      {status}
    </span>
  );
}

const SEVERITY_STYLES: Record<string, string> = {
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-yellow-100 text-yellow-800",
  High: "bg-orange-100 text-orange-800",
  Critical: "bg-red-100 text-red-700",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span className={`ci-badge ${SEVERITY_STYLES[severity] ?? "bg-slate-100 text-slate-700"}`}>
      {severity}
    </span>
  );
}
