-- Festina SEO Intelligence — Fase 2/3: agendamento automático (Vercel Cron,
-- semanal) com histórico, checagem automática de contraste de cores e de
-- hierarquia de headings, declínio de posição/CTR via Search Console, e
-- alerta aos admins quando a varredura encontra problema novo de severidade
-- alta. Ver PROPOSTA_SEO_INTELLIGENCE.md.

ALTER TABLE seo_intelligence_runs
  ADD COLUMN trigger_type TEXT NOT NULL DEFAULT 'manual' CHECK (trigger_type IN ('manual', 'scheduled'));

ALTER TABLE seo_intelligence_issues
  DROP CONSTRAINT seo_intelligence_issues_issue_type_check;

ALTER TABLE seo_intelligence_issues
  ADD CONSTRAINT seo_intelligence_issues_issue_type_check CHECK (issue_type IN (
    'broken_link', 'missing_canonical', 'missing_hreflang', 'missing_structured_data', 'invalid_json_ld',
    'low_contrast', 'missing_h1', 'multiple_h1', 'heading_level_skip', 'search_console_decline'
  ));

-- Wording editável pro admin do alerta de problema novo de severidade alta —
-- mesmo padrão de seed incremental de 104_tasks_notification_templates.sql.
INSERT INTO notification_templates (key, title_template, body_template, description) VALUES
  ('seo_intelligence_issue_found', 'Novo(s) problema(s) de SEO encontrado(s)', '{{count}} problema(s) de severidade alta na última varredura — confira em Configurações → SEO → Diagnóstico.',
    'Enviada a todos os admins quando a varredura do Festina SEO Intelligence (manual ou agendada) encontra um problema de severidade alta que não existia na execução anterior. Placeholders: {{count}}.');
