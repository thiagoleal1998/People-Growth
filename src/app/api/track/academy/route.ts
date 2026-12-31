import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";

// courseSlug é dinâmico (cadastrado no admin, não um registry estático
// como o do AI Lab) — valida só o formato, não contra uma lista fixa.
const SLUG_RE = /^[a-z0-9-]{1,80}$/;
const VALID_EVENT_TYPES = new Set([
  "course_view",
  "course_start",
  "lesson_complete",
  "quiz_complete",
  "course_complete",
  "business_lead_submit",
  "related_tool_click",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { courseSlug, eventType, locale } = body as Record<string, unknown>;

    if (typeof courseSlug !== "string" || !SLUG_RE.test(courseSlug)) {
      return NextResponse.json({ error: "Curso inválido." }, { status: 400 });
    }
    if (typeof eventType !== "string" || !VALID_EVENT_TYPES.has(eventType)) {
      return NextResponse.json({ error: "Evento inválido." }, { status: 400 });
    }
    const safeLocale = locale === "en" ? "en" : "pt";

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "academy-event", { maxAttempts: 120, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ success: true }); // swallow, don't let clients learn the limit
    }

    const supabase = await createAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const client = supabase as any;
    await client.from("academy_events").insert({ course_slug: courseSlug, event_type: eventType, locale: safeLocale });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Track Academy event error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
