import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";
import { AI_LAB_TOOLS } from "@/lib/ai-lab/registry";

const VALID_SLUGS = new Set(AI_LAB_TOOLS.map((t) => t.slug));
const VALID_EVENT_TYPES = new Set(["completed", "prompt_copied", "exported", "lead_submitted"]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { toolSlug, eventType, locale } = body as Record<string, unknown>;

    if (typeof toolSlug !== "string" || !VALID_SLUGS.has(toolSlug)) {
      return NextResponse.json({ error: "Ferramenta inválida." }, { status: 400 });
    }
    if (typeof eventType !== "string" || !VALID_EVENT_TYPES.has(eventType)) {
      return NextResponse.json({ error: "Evento inválido." }, { status: 400 });
    }
    const safeLocale = locale === "en" ? "en" : "pt";

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "ai-lab-event", { maxAttempts: 120, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ success: true }); // swallow, don't let clients learn the limit
    }

    const supabase = await createAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const client = supabase as any;
    await client.from("ai_lab_tool_events").insert({ tool_slug: toolSlug, event_type: eventType, locale: safeLocale });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Track AI Lab event error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
