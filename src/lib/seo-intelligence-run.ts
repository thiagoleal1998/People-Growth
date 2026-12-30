// Shared by the on-demand admin route (src/app/api/admin/seo-intelligence/
// run/route.ts) and the weekly scheduled one (src/app/api/cron/seo-
// intelligence/route.ts) — same "create run row -> crawl -> insert issues
// -> update run -> alert if something new and severe showed up" sequence
// either way, only the trigger_type and whether Search Console's slower
// check runs differ.
import { createAdminClient } from "@/lib/supabase/server";
import { runSeoIntelligenceCrawl, getSearchConsoleDeclineIssues, getPageSpeedIssues, type SeoIssue } from "@/lib/seo-intelligence";
import { insertNotification } from "@/lib/notify";

type AdminClient = Awaited<ReturnType<typeof createAdminClient>>;

async function notifyAdminsOfNewHighSeverityIssues(client: AdminClient, runId: string, issues: SeoIssue[]): Promise<void> {
  const highSeverity = issues.filter((i) => i.severity === "high");
  if (highSeverity.length === 0) return;

  const { data: previousRun } = await client
    .from("seo_intelligence_runs")
    .select("id")
    .eq("status", "completed")
    .neq("id", runId)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let previousSignatures = new Set<string>();
  if (previousRun) {
    const { data: previousIssues } = await client
      .from("seo_intelligence_issues")
      .select("page_url, issue_type")
      .eq("run_id", previousRun.id)
      .eq("severity", "high");
    previousSignatures = new Set((previousIssues ?? []).map((i) => `${i.page_url}|${i.issue_type}`));
  }

  const newIssues = highSeverity.filter((i) => !previousSignatures.has(`${i.pageUrl}|${i.issueType}`));
  if (newIssues.length === 0) return;

  const { data: admins } = await client.from("user_profiles").select("id").eq("role", "admin");
  if (!admins || admins.length === 0) return;

  await Promise.all(
    admins.map((a: { id: string }) =>
      insertNotification(client, a.id, "seo_intelligence_issue_found", { count: String(newIssues.length) }, "/admin/configuracoes?tab=seo")
    )
  );
}

export async function runAndRecordSeoIntelligence(opts: {
  baseUrl: string;
  triggerType: "manual" | "scheduled";
  includeSearchConsole: boolean;
}): Promise<{ success: true; pagesChecked: number; issuesFound: number } | { success: false; error: string }> {
  const client = await createAdminClient();

  const { data: run, error: insertError } = await client
    .from("seo_intelligence_runs")
    .insert({ status: "running", trigger_type: opts.triggerType })
    .select()
    .single();
  if (insertError || !run) {
    return { success: false, error: insertError?.message ?? "Falha ao criar execução." };
  }

  try {
    const { pagesChecked, issues } = await runSeoIntelligenceCrawl(opts.baseUrl);
    if (opts.includeSearchConsole) {
      issues.push(...(await getSearchConsoleDeclineIssues()));
    }
    // Unlike Search Console's decline check, not gated behind triggerType —
    // PageSpeed Insights' free quota is generous enough (25k/day) that the
    // only cost is the few extra seconds of the Lighthouse runs themselves
    // (just 2 fixed URLs, see pageSpeedUrls() in seo-intelligence.ts), which
    // the manual button's existing 180s budget absorbs fine.
    issues.push(...(await getPageSpeedIssues(opts.baseUrl)));

    if (issues.length > 0) {
      const { error: issuesError } = await client.from("seo_intelligence_issues").insert(
        issues.map((i) => ({ run_id: run.id, page_url: i.pageUrl, issue_type: i.issueType, severity: i.severity, description: i.description }))
      );
      if (issuesError) throw new Error(issuesError.message);
    }

    await client
      .from("seo_intelligence_runs")
      .update({ status: "completed", finished_at: new Date().toISOString(), pages_checked: pagesChecked, issues_found: issues.length })
      .eq("id", run.id);

    await notifyAdminsOfNewHighSeverityIssues(client, run.id, issues);

    return { success: true, pagesChecked, issuesFound: issues.length };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await client.from("seo_intelligence_runs").update({ status: "failed", finished_at: new Date().toISOString(), error_message: message }).eq("id", run.id);
    return { success: false, error: message };
  }
}
