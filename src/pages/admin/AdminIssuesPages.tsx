import { useIssues } from "@/lib/useIssues";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { AdminIssuesView } from "@/components/AdminIssuesView";

export function AdminAllIssues() {
  const { issues, loading, refresh } = useIssues();
  return (
    <DashboardShell active="/admin/issues">
      <PageHeader title="All issues" description="Every community report submitted." />
      <AdminIssuesView issues={issues} loading={loading} refresh={refresh} title="All issues" description="" />
    </DashboardShell>
  );
}

export function AdminPendingIssues() {
  const { issues, loading, refresh } = useIssues();
  return (
    <DashboardShell active="/admin/pending">
      <PageHeader title="Pending issues" description="Reports awaiting review or in progress." />
      <AdminIssuesView
        issues={issues}
        loading={loading}
        refresh={refresh}
        title="Pending issues"
        description=""
        statuses={["Submitted", "Under Review", "In Progress", "Reopened"]}
      />
    </DashboardShell>
  );
}

export function AdminResolvedIssues() {
  const { issues, loading, refresh } = useIssues();
  return (
    <DashboardShell active="/admin/resolved">
      <PageHeader title="Resolved issues" description="Reports marked as resolved or rejected." />
      <AdminIssuesView
        issues={issues}
        loading={loading}
        refresh={refresh}
        title="Resolved issues"
        description=""
        statuses={["Resolved", "Rejected"]}
      />
    </DashboardShell>
  );
}
