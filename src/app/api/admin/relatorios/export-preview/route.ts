import { NextRequest, NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { resolveReportAuthor } from "@/lib/relatorios/report-author";
import { buildGeneralReportData } from "@/lib/relatorios/build-general-report";
import { createClient } from "@/lib/supabase/server";
import { parseReportDateRange } from "@/lib/relatorios/date-range";

export async function GET(req: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const { since, until } = parseReportDateRange(searchParams);

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: logoConfig } = await (supabase as any).from("site_config").select("value").eq("key", "logo_url").maybeSingle();

  const [author, data] = await Promise.all([resolveReportAuthor(profile), buildGeneralReportData(since, until)]);

  return NextResponse.json({
    logoUrl: logoConfig?.value ?? null,
    authorName: author.name,
    authorRole: author.role,
    generatedAt: new Date().toISOString(),
    data,
  });
}
