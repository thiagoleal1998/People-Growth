-- Festina SEO Intelligence (Fase 1): varredura sob demanda do site público
-- checando canonical/hreflang/dados estruturados/links quebrados, a partir
-- das URLs do próprio sitemap.xml. Ver PROPOSTA_SEO_INTELLIGENCE.md.

CREATE TABLE seo_intelligence_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed')),
  pages_checked INT NOT NULL DEFAULT 0,
  issues_found INT NOT NULL DEFAULT 0,
  error_message TEXT
);

CREATE TABLE seo_intelligence_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid NOT NULL REFERENCES seo_intelligence_runs(id) ON DELETE CASCADE,
  page_url TEXT NOT NULL,
  issue_type TEXT NOT NULL CHECK (issue_type IN ('broken_link', 'missing_canonical', 'missing_hreflang', 'missing_structured_data', 'invalid_json_ld')),
  severity TEXT NOT NULL CHECK (severity IN ('high', 'medium', 'low')),
  description TEXT NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX seo_intelligence_issues_run_id_idx ON seo_intelligence_issues(run_id);

ALTER TABLE seo_intelligence_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_intelligence_issues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access to seo_intelligence_runs" ON seo_intelligence_runs
  FOR ALL USING (current_user_role() = 'admin');

CREATE POLICY "Admin full access to seo_intelligence_issues" ON seo_intelligence_issues
  FOR ALL USING (current_user_role() = 'admin');
