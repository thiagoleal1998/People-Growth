import { NextRequest, NextResponse } from "next/server";
import { runAndRecordSeoIntelligence } from "@/lib/seo-intelligence-run";

// Runs once a week via Vercel Cron (see vercel.json) — same CRON_SECRET
// gate as find-deals/social-followers. Unlike the on-demand admin button,
// this run also pays for Search Console's period-over-period comparison
// (two extra API calls), since it only happens once a week.
export const maxDuration = 180;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";
  const result = await runAndRecordSeoIntelligence({ baseUrl, triggerType: "scheduled", includeSearchConsole: true });
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }
  return NextResponse.json(result);
}
