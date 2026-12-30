import { NextRequest, NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { resolveReportAuthor } from "@/lib/relatorios/report-author";
import { fetchSeoIntelligenceReportData } from "@/lib/seo-intelligence-report";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const runId = searchParams.get("runId");

  const report = await fetchSeoIntelligenceReportData(runId);
  if (!report) {
    return NextResponse.json({ error: "Execução não encontrada." }, { status: 404 });
  }

  const supabase = await createClient();
  const { data: configRows } = await supabase
    .from("site_config")
    .select("key,value")
    .in("key", ["logo_document_url", "report_decoration_url"]);
  const configMap = Object.fromEntries((configRows ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));

  const author = await resolveReportAuthor(profile);

  return NextResponse.json({
    logoUrl: configMap.logo_document_url ?? null,
    decorationUrl: configMap.report_decoration_url ?? null,
    authorName: author.name,
    authorRole: author.role,
    generatedAt: new Date().toISOString(),
    run: {
      startedAt: report.run.startedAt,
      triggerType: report.run.triggerType,
      pagesChecked: report.run.pagesChecked,
      issuesFound: report.run.issuesFound,
    },
    issues: report.issues,
  });
}
