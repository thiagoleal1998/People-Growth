// Server Component puro (sem "use client") — nenhum vídeo real foi
// fornecido ainda (ver plano da Festina Academy), então o caminho comum
// nesta fase é o fallback de transcrição. O player em si é <video>
// nativo (sem terceiros), pronto para quando os arquivos chegarem.
// A transcrição usa <details>/<summary> nativo em vez de um toggle com
// estado — evita precisar de "use client" só para isso (CLAUDE.md:
// onClick em Server Component quebra a página).
export function LessonVideoPlayer({
  videoUrl,
  posterUrl,
  vttUrl,
  transcript,
  title,
  locale,
  transcriptLabel,
  noVideoLabel,
}: {
  videoUrl?: string | null;
  posterUrl?: string | null;
  vttUrl?: string | null;
  transcript?: string | null;
  title: string;
  locale: "pt" | "en";
  transcriptLabel: string;
  noVideoLabel: string;
}) {
  return (
    <div>
      {videoUrl ? (
        <video
          controls
          preload="none"
          poster={posterUrl ?? undefined}
          aria-label={title}
          style={{ width: "100%", borderRadius: "0.75rem", backgroundColor: "#000" }}
        >
          <source src={videoUrl} />
          {vttUrl && <track kind="captions" src={vttUrl} srcLang={locale} label={locale === "en" ? "English" : "Português"} default />}
        </video>
      ) : (
        <div
          style={{
            borderRadius: "0.75rem",
            border: "1px dashed var(--site-border-strong)",
            backgroundColor: "var(--site-surface-alt)",
            padding: "1.5rem",
            textAlign: "center",
            color: "var(--site-muted)",
            fontSize: "0.9375rem",
          }}
        >
          {noVideoLabel}
        </div>
      )}
      {transcript && (
        <details style={{ marginTop: "1rem" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--site-text)", fontSize: "0.9375rem" }}>{transcriptLabel}</summary>
          <p style={{ whiteSpace: "pre-wrap", color: "var(--site-muted)", fontSize: "0.9375rem", lineHeight: 1.75, marginTop: "0.75rem" }}>
            {transcript}
          </p>
        </details>
      )}
    </div>
  );
}
