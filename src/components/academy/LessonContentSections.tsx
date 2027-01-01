import { splitIntoSections } from "@/lib/academy/content-sections";

// Server Component puro — <details>/<summary> nativo, mesmo padrão já
// usado no acordeão de currículo do curso (cursos/[slug]/page.tsx), só
// que aqui quebrando o corpo da aula por "## título" em vez de por
// módulo/aula. Primeira seção ("Objetivos desta aula", por convenção)
// já vem aberta; o resto fica colapsado até o aluno clicar.
export function LessonContentSections({ html }: { html: string }) {
  const { preambleHtml, sections } = splitIntoSections(html);

  if (sections.length === 0) {
    return <div style={{ color: "var(--site-text)", fontSize: "1rem", lineHeight: 1.8 }} dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return (
    <div>
      {preambleHtml.trim() && (
        <div style={{ color: "var(--site-text)", fontSize: "1rem", lineHeight: 1.8, marginBottom: "1.5rem" }} dangerouslySetInnerHTML={{ __html: preambleHtml }} />
      )}
      {sections.map((section, i) => (
        <details
          key={i}
          open={i === 0}
          style={{ backgroundColor: i === 0 ? "var(--site-surface-alt)" : "var(--site-card)", borderRadius: "0.875rem", border: "1px solid var(--site-border)", overflow: "hidden", marginBottom: "0.75rem" }}
        >
          <summary style={{ cursor: "pointer", padding: "1rem 1.25rem", fontWeight: 800, fontSize: "1.0625rem", color: "var(--site-text)" }}>{section.heading}</summary>
          <div
            style={{ color: "var(--site-text)", fontSize: "1rem", lineHeight: 1.8, padding: "0 1.25rem 1.25rem" }}
            dangerouslySetInnerHTML={{ __html: section.bodyHtml }}
          />
        </details>
      ))}
    </div>
  );
}
