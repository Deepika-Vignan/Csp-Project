import { useEffect } from "react";
import { AuthProvider, useAuth } from "@/lib/auth";
import { useRouter } from "@/lib/router";
import { FullPageLoader } from "@/components/Feedback";
import { LandingPage, AuthPage } from "@/pages/LandingAuth";
import { ReportIssuePage } from "@/pages/ReportIssuePage";
import { ResidentDashboard } from "@/pages/ResidentDashboard";
import { MyReportsPage } from "@/pages/MyReportsPage";
import { CommunityIssuesPage } from "@/pages/CommunityIssuesPage";
import { AnnouncementsPage } from "@/pages/AnnouncementsPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { AdminDashboard } from "@/pages/admin/AdminDashboard";
import { AdminAllIssues, AdminPendingIssues, AdminResolvedIssues } from "@/pages/admin/AdminIssuesPages";
import { AdminResidentsPage } from "@/pages/admin/AdminResidentsPage";
import { AdminAnnouncementsPage } from "@/pages/admin/AdminAnnouncementsPage";
import { AdminStatsPage } from "@/pages/admin/AdminStatsPage";
import { ModeratorDashboard } from "@/pages/moderator/ModeratorDashboard";
import { ModeratorAdminsPage } from "@/pages/moderator/ModeratorAdminsPage";
import { ModeratorSetupPage } from "@/pages/moderator/ModeratorSetupPage";

function Redirect({ to }: { to: string }) {
  const { navigate } = useRouter();
  useEffect(() => { navigate(to); }, [to, navigate]);
  return null;
}

function Routes() {
  const { session, profile, loading, role } = useAuth();
  const { route } = useRouter();
  const path = route.path;

  if (loading) return <FullPageLoader />;

  // Public routes
  if (path === "/" || path === "") return <LandingPage />;
  if (path === "/login") {
    if (session && profile) return <Redirect to={defaultRoute(role)} />;
    return <AuthPage mode="login" />;
  }
  if (path === "/register") {
    if (session && profile) return <Redirect to={defaultRoute(role)} />;
    return <AuthPage mode="register" />;
  }
  if (path === "/setup/moderator") return <ModeratorSetupPage />;

  // Protected: require session + profile
  if (!session || !profile) return <Redirect to="/login" />;

  // Resident routes
  if (path === "/resident") {
    if (role !== "resident") return <Redirect to={defaultRoute(role)} />;
    return <ResidentDashboard />;
  }
  if (path === "/resident/report") {
    if (role !== "resident") return <Redirect to={defaultRoute(role)} />;
    return <ReportIssuePage />;
  }
  if (path === "/resident/my-reports") {
    if (role !== "resident") return <Redirect to={defaultRoute(role)} />;
    return <MyReportsPage />;
  }
  if (path === "/resident/issues") {
    if (role !== "resident") return <Redirect to={defaultRoute(role)} />;
    return <CommunityIssuesPage />;
  }
  if (path === "/resident/announcements") {
    if (role !== "resident") return <Redirect to={defaultRoute(role)} />;
    return <AnnouncementsPage />;
  }
  if (path === "/resident/profile") {
    if (role !== "resident") return <Redirect to={defaultRoute(role)} />;
    return <ProfilePage basePath="/resident" />;
  }

  // Admin routes
  if (path === "/admin") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <AdminDashboard />;
  }
  if (path === "/admin/issues") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <AdminAllIssues />;
  }
  if (path === "/admin/pending") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <AdminPendingIssues />;
  }
  if (path === "/admin/resolved") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <AdminResolvedIssues />;
  }
  if (path === "/admin/residents") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <AdminResidentsPage />;
  }
  if (path === "/admin/announcements") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <AdminAnnouncementsPage />;
  }
  if (path === "/admin/stats") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <AdminStatsPage />;
  }
  if (path === "/admin/profile") {
    if (role !== "admin") return <Redirect to={defaultRoute(role)} />;
    return <ProfilePage basePath="/admin" />;
  }

  // Moderator routes
  if (path === "/moderator") {
    if (role !== "moderator") return <Redirect to={defaultRoute(role)} />;
    return <ModeratorDashboard />;
  }
  if (path === "/moderator/admins") {
    if (role !== "moderator") return <Redirect to={defaultRoute(role)} />;
    return <ModeratorAdminsPage />;
  }
  if (path === "/moderator/profile") {
    if (role !== "moderator") return <Redirect to={defaultRoute(role)} />;
    return <ProfilePage basePath="/moderator" />;
  }

  // Unknown -> home
  return <Redirect to="/" />;
}

function defaultRoute(role: string | null): string {
  if (role === "moderator") return "/moderator";
  if (role === "admin") return "/admin";
  return "/resident";
}

export default function App() {
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  );
}
