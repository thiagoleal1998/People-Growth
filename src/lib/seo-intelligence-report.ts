// Shared data-fetching for the Festina SEO Intelligence report export (Word
// preview + download routes) — both need the exact same run+issues lookup,
// just render it differently (JSON for the preview, .docx bytes for the
// download).
import { createAdminClient } from "@/lib/supabase/server";
import { SEO_ISSUE_TYPE_LABELS, SEO_SEVERITY_LABELS, SEO_SEVERITY_ORDER, type SeoIssueSeverity, type SeoIssueType } from "@/lib/seo-intelligence-types";

export type SeoReportRun = {
  id: string;
  startedAt: string;
  status: "running" | "completed" | "failed";
  triggerType: "manual" | "scheduled";
  pagesChecked: number;
  issuesFound: number;
};

export type SeoReportIssue = {
  pageUrl: string;
  issueType: SeoIssueType;
  severity: SeoIssueSeverity;
  description: string;
};

export async function fetchSeoIntelligenceReportData(runId: string | null): Promise<{ run: SeoReportRun; issues: SeoReportIssue[] } | null> {
  const client = await createAdminClient();

  const runQuery = runId
    ? client.from("seo_intelligence_runs").select("*").eq("id", runId).maybeSingle()
    : client.from("seo_intelligence_runs").select("*").order("started_at", { ascending: false }).limit(1).maybeSingle();
  const { data: runRow } = await runQuery;
  if (!runRow) return null;

  const { data: issueRows } = await client
    .from("seo_intelligence_issues")
    .select("page_url, issue_type, severity, description")
    .eq("run_id", runRow.id);

  const issues: SeoReportIssue[] = ((issueRows ?? []) as { page_url: string; issue_type: string; severity: string; description: string }[])
    .map((row) => ({
      pageUrl: row.page_url,
      issueType: row.issue_type as SeoIssueType,
      severity: row.severity as SeoIssueSeverity,
      description: row.description,
    }))
    .sort((a, b) => SEO_SEVERITY_ORDER[a.severity] - SEO_SEVERITY_ORDER[b.severity]);

  return {
    run: {
      id: runRow.id,
      startedAt: runRow.started_at,
      status: runRow.status,
      triggerType: runRow.trigger_type,
      pagesChecked: runRow.pages_checked,
      issuesFound: runRow.issues_found,
    },
    issues,
  };
}

export function severityCounts(issues: SeoReportIssue[]): Record<SeoIssueSeverity, number> {
  return {
    high: issues.filter((i) => i.severity === "high").length,
    medium: issues.filter((i) => i.severity === "medium").length,
    low: issues.filter((i) => i.severity === "low").length,
  };
}

export { SEO_ISSUE_TYPE_LABELS, SEO_SEVERITY_LABELS };
