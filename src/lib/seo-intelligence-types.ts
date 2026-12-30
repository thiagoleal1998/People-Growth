// Tipos e rótulos do módulo Festina SEO Intelligence, isolados num arquivo
// sem nenhuma dependência de servidor (ao contrário de seo-intelligence.ts,
// que importa search-console.ts/google-auth-library) para que possam ser
// importados tanto pelo lado servidor quanto pelo client component
// SeoIntelligencePanel.tsx sem puxar `child_process` para o bundle do browser.

export type SeoIssueType =
  | "broken_link"
  | "missing_canonical"
  | "missing_hreflang"
  | "missing_structured_data"
  | "invalid_json_ld"
  | "low_contrast"
  | "missing_h1"
  | "multiple_h1"
  | "heading_level_skip"
  | "search_console_decline"
  | "poor_performance_score"
  | "poor_lcp"
  | "poor_cls"
  | "poor_inp";
export type SeoIssueSeverity = "high" | "medium" | "low";
export type SeoIssue = { pageUrl: string; issueType: SeoIssueType; severity: SeoIssueSeverity; description: string };

export const SEO_ISSUE_TYPE_LABELS: Record<SeoIssueType, string> = {
  broken_link: "Link quebrado",
  missing_canonical: "Canonical ausente",
  missing_hreflang: "Hreflang ausente",
  missing_structured_data: "Dados estruturados ausentes",
  invalid_json_ld: "JSON-LD inválido",
  low_contrast: "Contraste insuficiente",
  missing_h1: "H1 ausente",
  multiple_h1: "H1 duplicado",
  heading_level_skip: "Salto de heading",
  search_console_decline: "Queda no Search Console",
  poor_performance_score: "Performance baixa (PageSpeed)",
  poor_lcp: "LCP ruim (PageSpeed)",
  poor_cls: "CLS ruim (PageSpeed)",
  poor_inp: "INP ruim (PageSpeed)",
};

export const SEO_SEVERITY_LABELS: Record<SeoIssueSeverity, string> = { high: "Alta", medium: "Média", low: "Baixa" };
export const SEO_SEVERITY_ORDER: Record<SeoIssueSeverity, number> = { high: 0, medium: 1, low: 2 };
