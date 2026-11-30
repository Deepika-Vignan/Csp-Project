import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Issue } from "@/lib/types";

export function useIssues() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("issues")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    setIssues((data as Issue[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { issues, loading, error, refresh };
}

export function computeStats(issues: Issue[]) {
  return {
    total: issues.length,
    submitted: issues.filter((i) => i.status === "Submitted").length,
    review: issues.filter((i) => i.status === "Under Review").length,
    inProgress: issues.filter((i) => i.status === "In Progress").length,
    resolved: issues.filter((i) => i.status === "Resolved").length,
    rejected: issues.filter((i) => i.status === "Rejected").length,
    reopened: issues.filter((i) => i.status === "Reopened").length,
  };
}
