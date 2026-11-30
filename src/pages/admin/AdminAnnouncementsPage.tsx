import { useEffect, useState } from "react";
import { Megaphone, Plus, Trash2, Pencil } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import type { Announcement } from "@/lib/types";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { Alert, EmptyState, Spinner } from "@/components/Feedback";

export function AdminAnnouncementsPage() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Announcement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) console.error(error.message);
    setItems((data as Announcement[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function resetForm() {
    setTitle(""); setContent(""); setEditId(null); setShowForm(false); setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !content.trim()) { setError("Title and content are required."); return; }
    setSaving(true);
    if (editId) {
      const { error } = await supabase.from("announcements")
        .update({ title: title.trim(), content: content.trim() }).eq("id", editId);
      if (error) setError(error.message);
    } else {
      const { error } = await supabase.from("announcements")
        .insert({ title: title.trim(), content: content.trim(), author_id: profile!.id });
      if (error) setError(error.message);
    }
    setSaving(false);
    if (!error) { resetForm(); await load(); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this announcement? This cannot be undone.")) return;
    const { error } = await supabase.from("announcements").delete().eq("id", id);
    if (error) alert(error.message);
    await load();
  }

  function startEdit(a: Announcement) {
    setEditId(a.id); setTitle(a.title); setContent(a.content); setShowForm(true);
  }

  return (
    <DashboardShell active="/admin/announcements">
      <PageHeader
        title="Announcements"
        description="Publish community updates for residents."
        action={<button onClick={() => { resetForm(); setShowForm(true); }} className="ci-btn-primary"><Plus className="h-4 w-4" /> New announcement</button>}
      />

      {showForm && (
        <div className="ci-card mb-6 p-5">
          <h3 className="text-base font-semibold text-slate-900">{editId ? "Edit announcement" : "New announcement"}</h3>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="ci-label" htmlFor="annTitle">Title</label>
              <input id="annTitle" className="ci-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} />
            </div>
            <div>
              <label className="ci-label" htmlFor="annContent">Content</label>
              <textarea id="annContent" className="ci-input min-h-[120px] resize-y" value={content} onChange={(e) => setContent(e.target.value)} maxLength={3000} />
            </div>
            {error && <Alert type="error" message={error} />}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={resetForm} className="ci-btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="ci-btn-primary">{saving ? <Spinner className="h-4 w-4" /> : "Publish"}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-slate-400" /></div>
      ) : items.length === 0 ? (
        <EmptyState icon={<Megaphone className="h-10 w-10" />} title="No announcements" description="Publish your first community update." />
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <article key={a.id} className="ci-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">{a.title}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">{new Date(a.created_at).toLocaleString()}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{a.content}</p>
                </div>
                <div className="flex flex-shrink-0 gap-1">
                  <button onClick={() => startEdit(a)} className="ci-btn-ghost !p-2" title="Edit"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(a.id)} className="ci-btn-ghost !p-2 text-red-600 hover:bg-red-50" title="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
