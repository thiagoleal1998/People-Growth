import { NextRequest, NextResponse } from "next/server";
import { getCurrentProfile, isCurrentUserFounder } from "@/lib/auth/profile";
import { resolveReportAuthor } from "@/lib/relatorios/report-author";
import { buildGeneralReportData } from "@/lib/relatorios/build-general-report";
import { createClient } from "@/lib/supabase/server";
import { parseReportDateRange } from "@/lib/relatorios/date-range";

export async function GET(req: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin" || !(await isCurrentUserFounder(profile))) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const { since, until } = parseReportDateRange(searchParams);

  const supabase = await createClient();
  // logo_document_url is the colored/dark variant for white backgrounds —
  // logo_url is a white wordmark made only for dark backgrounds and would be
  // invisible on this white preview page.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: configRows } = await (supabase as any)
    .from("site_config")
    .select("key,value")
    .in("key", ["logo_document_url", "report_decoration_url"]);
  const configMap = Object.fromEntries((configRows ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));

  const [author, data] = await Promise.all([resolveReportAuthor(profile), buildGeneralReportData(since, until)]);

  return NextResponse.json({
    logoUrl: configMap.logo_document_url ?? null,
    decorationUrl: configMap.report_decoration_url ?? null,
    authorName: author.name,
    authorRole: author.role,
    generatedAt: new Date().toISOString(),
    data,
  });
}
