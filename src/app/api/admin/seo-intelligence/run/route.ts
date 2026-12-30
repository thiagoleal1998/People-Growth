import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { runAndRecordSeoIntelligence } from "@/lib/seo-intelligence-run";

// Runs synchronously (not queued) — a single pass over the sitemap (capped
// at 250 URLs, 8-way concurrency) finishes well within this budget for the
// site's current size. See PROPOSTA_SEO_INTELLIGENCE.md's "Riscos" section
// for what to do if the sitemap grows large enough to need a real job queue.
// Search Console's own decline check is skipped here (reserved for the
// weekly cron run, src/app/api/cron/seo-intelligence/route.ts) so clicking
// the button stays fast and doesn't spend extra API quota on every click.
export const maxDuration = 180;

export async function POST() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";
  const result = await runAndRecordSeoIntelligence({ baseUrl, triggerType: "manual", includeSearchConsole: false });
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }
  return NextResponse.json(result);
}
