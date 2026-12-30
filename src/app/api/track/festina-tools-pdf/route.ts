import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";
import { FESTINA_TOOLS } from "@/lib/festina-tools/registry";

const VALID_SLUGS = new Set(FESTINA_TOOLS.map((t) => t.slug));

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { toolSlug, locale } = body as Record<string, unknown>;

    if (typeof toolSlug !== "string" || !VALID_SLUGS.has(toolSlug)) {
      return NextResponse.json({ error: "Ferramenta inválida." }, { status: 400 });
    }
    const safeLocale = locale === "en" ? "en" : "pt";

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "festina-tools-pdf", { maxAttempts: 60, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ success: true }); // swallow, don't let clients learn the limit
    }

    const supabase = await createAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const client = supabase as any;
    await client.from("festina_tools_pdf_events").insert({ tool_slug: toolSlug, locale: safeLocale });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Track Festina Tools PDF error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
