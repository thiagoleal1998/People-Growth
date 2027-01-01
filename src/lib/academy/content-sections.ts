// Quebra o HTML já renderizado de uma aula (saída de renderMarkdownLite)
// em seções por "## título" — usado só pela Academy pra virar acordeão
// (LessonContentSections.tsx), sem tocar em markdown-lite.ts nem afetar
// artigos: a quebra acontece depois da renderização, olhando só pras
// tags <h2> que o próprio renderMarkdownLite já produz.
export type ContentSection = { heading: string; bodyHtml: string };
export type ParsedLessonContent = { preambleHtml: string; sections: ContentSection[] };

const H2_RE = /<h2\b[^>]*>([\s\S]*?)<\/h2>/g;

export function splitIntoSections(html: string): ParsedLessonContent {
  const matches = [...html.matchAll(H2_RE)];
  if (matches.length === 0) {
    return { preambleHtml: html, sections: [] };
  }

  const preambleHtml = html.slice(0, matches[0].index ?? 0);
  const sections: ContentSection[] = matches.map((match, i) => {
    const heading = match[1].replace(/<[^>]+>/g, "").trim();
    const start = (match.index ?? 0) + match[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? html.length) : html.length;
    return { heading, bodyHtml: html.slice(start, end) };
  });

  return { preambleHtml, sections };
}
