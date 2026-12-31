// Dispara um evento anônimo de conclusão/uso — fire-and-forget, nunca
// bloqueia a ação em si (copiar prompt, exportar PDF). Sem nenhum dado
// pessoal: só o slug da ferramenta, o tipo de evento e o locale (mesmo
// espírito de src/lib/festina-tools/track.ts, generalizado porque aqui
// cada ferramenta tem uma ação de "conclusão" diferente, não só "PDF
// gerado").
export type AiLabEventType = "completed" | "prompt_copied" | "exported" | "lead_submitted";

export function trackAiLabEvent(toolSlug: string, eventType: AiLabEventType, locale: string): void {
  try {
    fetch("/api/track/ai-lab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolSlug, eventType, locale }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ambiente sem fetch (nunca deveria acontecer no navegador) — ignora
  }
}
