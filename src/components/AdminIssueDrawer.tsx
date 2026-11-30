import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Issue, IssueStatus } from "@/lib/types";
import { ISSUE_STATUSES } from "@/lib/types";
import { IssueDetailDrawer } from "@/components/IssueDetailDrawer";
import { Alert, Spinner } from "@/components/Feedback";

export function AdminIssueDrawer({
  issue,
  onClose,
  onUpdated,
}: {
  issue: Issue;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [status, setStatus] = useState<IssueStatus>(issue.status);
  const [remark, setRemark] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSave() {
    setError(null); setSuccess(false);
    if (status === issue.status && !remark.trim()) {
      setError("Change the status or add a remark to update.");
      return;
    }
    setSaving(true);
    const { error: uErr } = await supabase
      .from("issues")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", issue.id);
    if (uErr) { setError(uErr.message); setSaving(false); return; }

    const { error: hErr } = await supabase
      .from("issue_updates")
      .insert({
        issue_id: issue.id,
        status,
        remark: remark.trim() || null,
      });
    if (hErr) { setError(hErr.message); setSaving(false); return; }

    setSuccess(true);
    setRemark("");
    setSaving(false);
    onUpdated();
  }

  return (
    <IssueDetailDrawer issue={issue} onClose={onClose}>
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-800">Update issue</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="ci-label" htmlFor="admStatus">Status</label>
            <select id="admStatus" className="ci-input" value={status} onChange={(e) => setStatus(e.target.value as IssueStatus)}>
              {ISSUE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="ci-label" htmlFor="admRemark">Remark (optional unless status unchanged)</label>
          <textarea id="admRemark" className="ci-input min-h-[70px] resize-y" value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Add a note for the resident..." maxLength={1000} />
        </div>
        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message="Issue updated. The resident will see the new status." />}
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="ci-btn-secondary">Close</button>
          <button onClick={handleSave} disabled={saving} className="ci-btn-primary">
            {saving ? <Spinner className="h-4 w-4" /> : "Save update"}
          </button>
        </div>
      </div>
    </IssueDetailDrawer>
  );
}
