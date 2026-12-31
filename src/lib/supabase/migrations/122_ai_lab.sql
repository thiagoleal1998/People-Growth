-- Festina AI Lab (Fases 1-4) — biblioteca de prompts (conteúdo
-- gerenciável pelo admin) e eventos anônimos de uso das 4 ferramentas.
-- Prompt Studio, Diagnóstico de Maturidade e Calculadora de ROI rodam
-- inteiramente no navegador do visitante (ver src/lib/ai-lab/) — nenhum
-- dado de formulário passa pelo banco. A única exceção é a Biblioteca de
-- Prompts, cujo conteúdo é cadastrado no admin (não pelo visitante).

CREATE TABLE ai_lab_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  title_pt TEXT NOT NULL,
  title_en TEXT,
  body_pt TEXT NOT NULL,
  body_en TEXT,
  use_case_pt TEXT,
  use_case_en TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  compatible_tool TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('active', 'draft')),
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ai_lab_prompts_status_idx ON ai_lab_prompts(status);
CREATE INDEX ai_lab_prompts_category_idx ON ai_lab_prompts(category);

ALTER TABLE ai_lab_prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active ai_lab_prompts" ON ai_lab_prompts
  FOR SELECT USING (status = 'active');

CREATE POLICY "Admin can read all ai_lab_prompts" ON ai_lab_prompts
  FOR SELECT USING (current_user_role() = 'admin');

CREATE POLICY "Admin can insert ai_lab_prompts" ON ai_lab_prompts
  FOR INSERT WITH CHECK (current_user_role() = 'admin');

CREATE POLICY "Admin can update ai_lab_prompts" ON ai_lab_prompts
  FOR UPDATE USING (current_user_role() = 'admin');

CREATE POLICY "Admin can delete ai_lab_prompts" ON ai_lab_prompts
  FOR DELETE USING (current_user_role() = 'admin');

-- Evento anônimo de uso por ferramenta (conclusão do diagnóstico, prompt
-- copiado, PDF exportado, lead opcional enviado) — mede taxa de
-- conclusão sem guardar nenhum dado pessoal, mesmo espírito de
-- festina_tools_pdf_events (migração 121), generalizado para mais de um
-- tipo de evento por ferramenta.
CREATE TABLE ai_lab_tool_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_slug TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('completed', 'prompt_copied', 'exported', 'lead_submitted')),
  locale TEXT NOT NULL CHECK (locale IN ('pt', 'en')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ai_lab_tool_events_tool_slug_idx ON ai_lab_tool_events(tool_slug);
CREATE INDEX ai_lab_tool_events_created_at_idx ON ai_lab_tool_events(created_at);

ALTER TABLE ai_lab_tool_events ENABLE ROW LEVEL SECURITY;

-- Inserts only ever happen via createAdminClient() (service role, bypasses
-- RLS) from the public, unauthenticated /api/track/ai-lab route — same
-- reasoning as festina_tools_pdf_events. This policy only covers admin
-- reads of the resulting data in /admin/laboratorio-ia.
CREATE POLICY "Admin can read ai_lab_tool_events" ON ai_lab_tool_events
  FOR SELECT USING (current_user_role() = 'admin');
