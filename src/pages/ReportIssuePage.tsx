import { useState } from "react";
import { FilePlus, Upload, X, CheckCircle2 } from "lucide-react";
import { supabase, STORAGE_BUCKET } from "@/lib/supabase";
import { useRouter } from "@/lib/router";
import {
  ISSUE_CATEGORIES, SEVERITY_LEVELS, LOCALITIES, type Issue,
} from "@/lib/types";
import { DashboardShell, PageHeader } from "@/components/DashboardShell";
import { Alert, Spinner, EmptyState } from "@/components/Feedback";

export function ReportIssuePage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("");
  const [locality, setLocality] = useState("");
  const [address, setAddress] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<Issue | null>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
    else setPreview(null);
  }

  function validate(): string | null {
    if (!title.trim()) return "Please enter a title.";
    if (!description.trim()) return "Please describe the issue.";
    if (!category) return "Please choose a category.";
    if (!severity) return "Please select a severity.";
    if (!locality) return "Please choose a locality.";
    if (!address.trim()) return "Please provide a detailed address.";
    if (file && file.size > 5 * 1024 * 1024) return "Photo must be under 5 MB.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const v = validate();
    if (v) { setError(v); return; }
    setLoading(true);

    try {
      let imagePath: string | null = null;
      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, file, { contentType: file.type || "image/jpeg" });
        if (upErr) throw new Error(upErr.message);
        imagePath = path;
      }

      const { data, error: insErr } = await supabase
        .from("issues")
        .insert({
          title: title.trim(),
          description: description.trim(),
          category,
          severity,
          locality,
          address: address.trim(),
          image_path: imagePath,
        })
        .select()
        .single();
      if (insErr) throw new Error(insErr.message);

      setSuccess(data as Issue);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <DashboardShell active="/resident/report">
        <div className="mx-auto max-w-lg">
          <div className="ci-card p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Report submitted</h2>
            <p className="mt-2 text-sm text-slate-500">
              Your issue has been recorded. Save your report ID to track its progress.
            </p>
            <div className="mt-5 rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase text-slate-500">Report ID</p>
              <p className="mt-1 text-lg font-bold text-blue-700">{success.report_id}</p>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button onClick={() => navigate("/resident/my-reports")} className="ci-btn-primary">
                View my reports
              </button>
              <button onClick={() => {
                setSuccess(null);
                setTitle(""); setDescription(""); setCategory(""); setSeverity("");
                setLocality(""); setAddress(""); setFile(null); setPreview(null);
              }} className="ci-btn-secondary">
                Report another
              </button>
            </div>
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell active="/resident/report">
      <PageHeader title="Report an issue" description="Describe a community problem you want the administration to address." />
      <div className="mx-auto max-w-2xl">
        <form onSubmit={handleSubmit} className="ci-card space-y-5 p-6">
          <div>
            <label className="ci-label" htmlFor="title">Issue title</label>
            <input id="title" className="ci-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Pothole on Main Road near park" maxLength={120} />
          </div>

          <div>
            <label className="ci-label" htmlFor="description">Description</label>
            <textarea id="description" className="ci-input min-h-[110px] resize-y" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what's wrong, since when, and any impact." maxLength={2000} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="ci-label" htmlFor="category">Category</label>
              <select id="category" className="ci-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Select category</option>
                {ISSUE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="ci-label" htmlFor="severity">Severity</label>
              <select id="severity" className="ci-input" value={severity} onChange={(e) => setSeverity(e.target.value)}>
                <option value="">Select severity</option>
                {SEVERITY_LEVELS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="ci-label" htmlFor="locality">Locality</label>
              <select id="locality" className="ci-input" value={locality} onChange={(e) => setLocality(e.target.value)}>
                <option value="">Select locality</option>
                {LOCALITIES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="ci-label" htmlFor="address">Detailed address</label>
              <input id="address" className="ci-input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House/Street/Landmark" maxLength={200} />
            </div>
          </div>

          <div>
            <label className="ci-label">Photograph (optional)</label>
            {preview ? (
              <div className="relative inline-block">
                <img src={preview} alt="Preview" className="h-40 w-auto rounded-lg border border-slate-200 object-cover" />
                <button type="button" onClick={() => { setFile(null); setPreview(null); }} className="absolute -right-2 -top-2 rounded-full bg-slate-800 p-1 text-white shadow">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50">
                <Upload className="h-6 w-6 text-slate-400" />
                <span className="text-sm text-slate-500">Click to upload (max 5 MB)</span>
                <input type="file" accept="image/*" className="hidden" onChange={onFileChange} />
              </label>
            )}
          </div>

          {error && <Alert type="error" message={error} />}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => navigate("/resident")} className="ci-btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="ci-btn-primary">
              {loading ? <Spinner className="h-4 w-4" /> : <><FilePlus className="h-4 w-4" /> Submit report</>}
            </button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}
