import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { createAdminClient } from "@/lib/supabase/server";
import { runSeoIntelligenceCrawl } from "@/lib/seo-intelligence";
import type { Database } from "@/types/database.types";

// Runs synchronously (not queued) — a single pass over the sitemap (capped
// at 250 URLs, 8-way concurrency) finishes well within this budget for the
// site's current size. See PROPOSTA_SEO_INTELLIGENCE.md's "Riscos" section
// for what to do if the sitemap grows large enough to need a real job queue.
export const maxDuration = 180;

type RunInsert = Database["public"]["Tables"]["seo_intelligence_runs"]["Insert"];
type RunUpdate = Database["public"]["Tables"]["seo_intelligence_runs"]["Update"];
type IssueInsert = Database["public"]["Tables"]["seo_intelligence_issues"]["Insert"];

export async function POST() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 });
  }

  const client = await createAdminClient();

  const runInsert: RunInsert = { status: "running" };
  const { data: run, error: insertError } = await client.from("seo_intelligence_runs").insert(runInsert).select().single();
  if (insertError || !run) {
    return NextResponse.json({ error: "Falha ao iniciar a varredura." }, { status: 500 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";

  try {
    const { pagesChecked, issues } = await runSeoIntelligenceCrawl(baseUrl);

    if (issues.length > 0) {
      const issueRows: IssueInsert[] = issues.map((issue) => ({
        run_id: run.id,
        page_url: issue.pageUrl,
        issue_type: issue.issueType,
        severity: issue.severity,
        description: issue.description,
      }));
      const { error: issuesError } = await client.from("seo_intelligence_issues").insert(issueRows);
      if (issuesError) throw issuesError;
    }

    const completedUpdate: RunUpdate = {
      status: "completed",
      finished_at: new Date().toISOString(),
      pages_checked: pagesChecked,
      issues_found: issues.length,
    };
    await client.from("seo_intelligence_runs").update(completedUpdate).eq("id", run.id);

    return NextResponse.json({ success: true, pagesChecked, issuesFound: issues.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Falha desconhecida durante a varredura.";
    const failedUpdate: RunUpdate = { status: "failed", finished_at: new Date().toISOString(), error_message: message };
    await client.from("seo_intelligence_runs").update(failedUpdate).eq("id", run.id);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
