// Dispara um evento anônimo de "PDF gerado" — fire-and-forget, nunca
// bloqueia nem atrasa o download do PDF em si. Sem nenhum dado pessoal:
// só o slug da ferramenta e o locale (mesmo espírito de
// src/components/Analytics.tsx, que já cobre as visitas de página).
export function trackFestinaToolsPdf(toolSlug: string, locale: string): void {
  try {
    fetch("/api/track/festina-tools-pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolSlug, locale }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ambiente sem fetch (nunca deveria acontecer no navegador) — ignora
  }
}
