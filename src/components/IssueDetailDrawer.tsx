import { useEffect, useState } from "react";
import { X, MapPin, Calendar, Tag, ImageIcon } from "lucide-react";
import { supabase, STORAGE_BUCKET } from "@/lib/supabase";
import type { Issue, IssueUpdate } from "@/lib/types";
import { StatusBadge, SeverityBadge } from "@/components/Badges";
import { Spinner, EmptyState } from "@/components/Feedback";

export function IssueDetailDrawer({
  issue,
  onClose,
  children,
}: {
  issue: Issue;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const [updates, setUpdates] = useState<IssueUpdate[]>([]);
  const [loadingUpdates, setLoadingUpdates] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from("issue_updates")
        .select("id, issue_id, status, remark, updated_by, created_at")
        .eq("issue_id", issue.id)
        .order("created_at", { ascending: true });
      if (active) {
        setUpdates((data as IssueUpdate[]) ?? []);
        setLoadingUpdates(false);
      }
    })();
    if (issue.image_path) {
      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(issue.image_path);
      setImageUrl(data.publicUrl);
    } else {
      setImageUrl(null);
    }
    return () => { active = false; };
  }, [issue.id, issue.image_path]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Report {issue.report_id}</p>
            <h2 className="truncate text-lg font-bold text-slate-900">{issue.title}</h2>
          </div>
          <button onClick={onClose} className="ci-btn-ghost !p-2"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={issue.status} />
            <SeverityBadge severity={issue.severity} />
            <span className="ci-badge bg-slate-100 text-slate-700">{issue.category}</span>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">Description</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{issue.description}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4 text-slate-400" /> {issue.locality}</div>
            <div className="flex items-center gap-2 text-slate-600"><Tag className="h-4 w-4 text-slate-400" /> {issue.address}</div>
            <div className="flex items-center gap-2 text-slate-600 col-span-full"><Calendar className="h-4 w-4 text-slate-400" /> Reported {new Date(issue.created_at).toLocaleString()}</div>
          </div>

          {imageUrl && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-800">Photograph</h3>
              <img src={imageUrl} alt="Issue" className="w-full rounded-lg border border-slate-200" />
            </div>
          )}
          {!imageUrl && (
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-400">
              <ImageIcon className="h-4 w-4" /> No photograph attached.
            </div>
          )}

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-800">Status history & remarks</h3>
            {loadingUpdates ? (
              <div className="flex justify-center py-4"><Spinner className="h-5 w-5 text-slate-400" /></div>
            ) : updates.length === 0 ? (
              <EmptyState title="No updates yet" description="Administrators haven't reviewed this report yet." />
            ) : (
              <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
                {updates.map((u) => (
                  <li key={u.id} className="relative">
                    <span className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-blue-600 ring-2 ring-white" />
                    <div className="rounded-lg bg-slate-50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        {u.status ? <StatusBadge status={u.status} /> : <span className="text-xs text-slate-500">Remark</span>}
                        <span className="text-xs text-slate-400">{new Date(u.created_at).toLocaleString()}</span>
                      </div>
                      {u.remark && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{u.remark}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {children && (
          <div className="border-t border-slate-200 px-5 py-4">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
