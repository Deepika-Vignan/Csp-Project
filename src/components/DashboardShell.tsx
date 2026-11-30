import { type ReactNode, useState } from "react";
import {
  LayoutDashboard, FilePlus, ListChecks, Megaphone, User as UserIcon,
  ClipboardList, CheckCircle2, Users, BarChart3, ShieldCheck, Menu, X, LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "@/lib/router";
import { COMMUNITY } from "@/lib/types";

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
}

const RESIDENT_NAV: NavItem[] = [
  { label: "Dashboard", to: "/resident", icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "Report an Issue", to: "/resident/report", icon: <FilePlus className="h-5 w-5" /> },
  { label: "My Reports", to: "/resident/my-reports", icon: <ListChecks className="h-5 w-5" /> },
  { label: "Community Issues", to: "/resident/issues", icon: <ClipboardList className="h-5 w-5" /> },
  { label: "Announcements", to: "/resident/announcements", icon: <Megaphone className="h-5 w-5" /> },
  { label: "My Profile", to: "/resident/profile", icon: <UserIcon className="h-5 w-5" /> },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", to: "/admin", icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "All Issues", to: "/admin/issues", icon: <ClipboardList className="h-5 w-5" /> },
  { label: "Pending Issues", to: "/admin/pending", icon: <ListChecks className="h-5 w-5" /> },
  { label: "Resolved Issues", to: "/admin/resolved", icon: <CheckCircle2 className="h-5 w-5" /> },
  { label: "Residents", to: "/admin/residents", icon: <Users className="h-5 w-5" /> },
  { label: "Announcements", to: "/admin/announcements", icon: <Megaphone className="h-5 w-5" /> },
  { label: "Reports & Stats", to: "/admin/stats", icon: <BarChart3 className="h-5 w-5" /> },
  { label: "Profile", to: "/admin/profile", icon: <UserIcon className="h-5 w-5" /> },
];

const MODERATOR_NAV: NavItem[] = [
  { label: "Dashboard", to: "/moderator", icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "Admin Accounts", to: "/moderator/admins", icon: <ShieldCheck className="h-5 w-5" /> },
  { label: "Profile", to: "/moderator/profile", icon: <UserIcon className="h-5 w-5" /> },
];

export function DashboardShell({
  children,
  active,
}: {
  children: ReactNode;
  active: string;
}) {
  const { profile, signOut } = useAuth();
  const { navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav =
    profile?.role === "moderator" ? MODERATOR_NAV :
    profile?.role === "admin" ? ADMIN_NAV : RESIDENT_NAV;

  const roleLabel =
    profile?.role === "moderator" ? "Moderator" :
    profile?.role === "admin" ? "Admin" : "Resident";

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-800/40">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
          CI
        </div>
        <div className="leading-tight">
          <div className="text-sm font-bold text-white">Community Insight</div>
          <div className="text-xs text-blue-200">{COMMUNITY.name}</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map((item) => {
          const isActive = active === item.to;
          return (
            <button
              key={item.to}
              onClick={() => { navigate(item.to); setMobileOpen(false); }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-blue-100 hover:bg-blue-800/40 hover:text-white"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/40 p-3">
        <div className="mb-2 flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/30 text-sm font-semibold text-white">
            {profile?.full_name?.charAt(0).toUpperCase() ?? "?"}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-semibold text-white">{profile?.full_name}</div>
            <div className="text-xs text-blue-200">{roleLabel}</div>
          </div>
        </div>
        <button
          onClick={async () => { await signOut(); navigate("/"); }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-800/40 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-blue-900 lg:block">
        {Sidebar}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-blue-900">
            {Sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Mobile header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button onClick={() => setMobileOpen(true)} className="ci-btn-ghost !p-2">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-blue-600 text-xs font-bold text-white">CI</div>
            <span className="text-sm font-semibold text-slate-800">Community Insight</span>
          </div>
          <button onClick={async () => { await signOut(); navigate("/"); }} className="ci-btn-ghost !p-2">
            <X className="h-5 w-5" />
          </button>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  tone = "blue",
}: {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone?: "blue" | "amber" | "emerald" | "slate" | "red" | "purple";
}) {
  const tones: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
    slate: "bg-slate-100 text-slate-700",
    red: "bg-red-50 text-red-700",
    purple: "bg-purple-50 text-purple-700",
  };
  return (
    <div className="ci-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${tones[tone]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
