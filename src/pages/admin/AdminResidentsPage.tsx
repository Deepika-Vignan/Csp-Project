import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { EmptyState, Spinner } from "@/components/Feedback";

interface ResidentRow extends Profile {
  report_count: number;
}

export function AdminResidentsPage() {
  const [loading, setLoading] = useState(true);
  const [residents, setResidents] = useState<ResidentRow[]>([]);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, phone, active, created_at")
        .eq("role", "resident")
        .order("created_at", { ascending: false });
      if (error) { console.error(error.message); setLoading(false); return; }
      const rows = data as Profile[];
      // Count reports per resident.
      const { data: all } = await supabase.from("issues").select("resident_id");
      const counts: Record<string, number> = {};
      (all ?? []).forEach((r: any) => { counts[r.resident_id] = (counts[r.resident_id] ?? 0) + 1; });
      setResidents(rows.map((r) => ({ ...r, report_count: counts[r.id] ?? 0 })));
      setLoading(false);
    })();
  }, []);

  return (
    <DashboardShell active="/admin/residents">
      <PageHeader title="Residents" description="Registered community members." />
      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : residents.length === 0 ? (
        <EmptyState icon={<Users className="h-10 w-10" />} title="No residents yet" description="Registered residents will appear here." />
      ) : (
        <div className="ci-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Phone</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Reports</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {residents.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                          {r.full_name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800">{r.full_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.phone || "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{r.report_count}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
