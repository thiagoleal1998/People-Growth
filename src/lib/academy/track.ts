// Dispara um evento anônimo de uso da Academy — fire-and-forget, nunca
// bloqueia a ação em si. Sem nenhum dado pessoal: só o slug do curso, o
// tipo de evento e o locale. Mesmo espírito de src/lib/ai-lab/track.ts.
export type AcademyEventType =
  | "course_view"
  | "course_start"
  | "lesson_complete"
  | "quiz_complete"
  | "course_complete"
  | "business_lead_submit"
  | "related_tool_click";

export function trackAcademyEvent(courseSlug: string, eventType: AcademyEventType, locale: string): void {
  try {
    fetch("/api/track/academy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseSlug, eventType, locale }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ambiente sem fetch (nunca deveria acontecer no navegador) — ignora
  }
}
