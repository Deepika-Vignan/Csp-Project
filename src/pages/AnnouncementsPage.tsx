import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Announcement } from "@/lib/types";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { EmptyState, Spinner } from "@/components/Feedback";

export function AnnouncementsPage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Announcement[]>([]);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) console.error(error.message);
      setItems((data as Announcement[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <DashboardShell active="/resident/announcements">
      <PageHeader title="Announcements" description="Latest updates from your community administrators." />
      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : items.length === 0 ? (
        <EmptyState icon={<Megaphone className="h-10 w-10" />} title="No announcements yet" description="Check back later for community updates." />
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <article key={a.id} className="ci-card p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <Megaphone className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">{a.title}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">{new Date(a.created_at).toLocaleString()}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{a.content}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
