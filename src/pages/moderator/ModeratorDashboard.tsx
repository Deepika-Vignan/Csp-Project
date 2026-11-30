import { useEffect, useState } from "react";
import { ShieldCheck, Users, UserCheck, ArrowRight, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { moderatorApi, type AdminAccount } from "@/lib/moderatorApi";
import { useRouter } from "@/lib/router";
import { DashboardShell, PageHeader, StatCard } from "@/components/DashboardShell";
import { Spinner } from "@/components/Feedback";

export function ModeratorDashboard() {
  const { navigate } = useRouter();
  const [loading, setLoading] = useState(true);
  const [residents, setResidents] = useState(0);
  const [admins, setAdmins] = useState<AdminAccount[]>([]);

  useEffect(() => {
    (async () => {
      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "resident");
      setResidents(count ?? 0);
      try {
        const { admins: list } = await moderatorApi.listAdmins();
        setAdmins(list);
      } catch (err) {
        console.error((err as Error).message);
      }
      setLoading(false);
    })();
  }, []);

  const activeCount = admins.filter((a) => a.active).length;

  return (
    <DashboardShell active="/moderator">
      <PageHeader
        title="Moderator dashboard"
        description="Manage admin accounts and oversee the platform."
        action={<button onClick={() => navigate("/moderator/admins")} className="ci-btn-primary"><Plus className="h-4 w-4" /> Manage admins</button>}
      />
      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total residents" value={residents} icon={<Users className="h-5 w-5" />} tone="blue" />
            <StatCard label="Total admin accounts" value={admins.length} icon={<ShieldCheck className="h-5 w-5" />} tone="purple" />
            <StatCard label="Active admins" value={activeCount} icon={<UserCheck className="h-5 w-5" />} tone="emerald" />
          </div>

          <div className="mt-8 ci-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-800">Recent admin accounts</h2>
              <button onClick={() => navigate("/moderator/admins")} className="text-sm font-semibold text-blue-700 hover:underline">
                Manage all <ArrowRight className="inline h-3.5 w-3.5" />
              </button>
            </div>
            {admins.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">No admin accounts yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {admins.slice(0, 5).map((a) => (
                  <li key={a.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
                        {a.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{a.full_name}</p>
                        <p className="text-xs text-slate-500">{a.email}</p>
                      </div>
                    </div>
                    <span className={`ci-badge ${a.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {a.active ? "Active" : "Inactive"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </DashboardShell>
  );
}
