-- Festina SEO Intelligence — integra o Google PageSpeed Insights (Core Web
-- Vitals reais da home PT/EN) à varredura existente. A chave da API fica
-- numa variável de ambiente (PAGESPEED_INSIGHTS_API_KEY), não no banco —
-- mesmo padrão de GOOGLE_SEARCH_CONSOLE_* em search-console.ts. Esta
-- migração só amplia o CHECK de issue_type. Ver PROPOSTA_SEO_INTELLIGENCE.md.

ALTER TABLE seo_intelligence_issues
  DROP CONSTRAINT seo_intelligence_issues_issue_type_check;

ALTER TABLE seo_intelligence_issues
  ADD CONSTRAINT seo_intelligence_issues_issue_type_check CHECK (issue_type IN (
    'broken_link', 'missing_canonical', 'missing_hreflang', 'missing_structured_data', 'invalid_json_ld',
    'low_contrast', 'missing_h1', 'multiple_h1', 'heading_level_skip', 'search_console_decline',
    'poor_performance_score', 'poor_lcp', 'poor_cls', 'poor_inp'
  ));
