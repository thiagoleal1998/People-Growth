-- Festina Tools (piloto) — MVP das 3 primeiras ferramentas gratuitas
-- (gerador de orçamento, ordem de serviço, relatório fotográfico).
-- Nenhum dado de formulário/arquivo do visitante passa pelo banco — os
-- 3 geradores rodam inteiramente no navegador (ver
-- src/lib/festina-tools/). A única coisa registrada aqui é um evento
-- anônimo por PDF gerado, pra medir taxa de conclusão (visita → PDF
-- exportado) sem guardar nenhum dado pessoal.

CREATE TABLE festina_tools_pdf_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_slug TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('pt', 'en')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX festina_tools_pdf_events_tool_slug_idx ON festina_tools_pdf_events(tool_slug);
CREATE INDEX festina_tools_pdf_events_created_at_idx ON festina_tools_pdf_events(created_at);

ALTER TABLE festina_tools_pdf_events ENABLE ROW LEVEL SECURITY;

-- Inserts only ever happen via createAdminClient() (service role, bypasses
-- RLS) from the public, unauthenticated /api/track/festina-tools-pdf route
-- — same reasoning as page_views/ad_events. This policy only covers admin
-- reads of the resulting data in /admin/festina-tools.
CREATE POLICY "Admin can read festina_tools_pdf_events" ON festina_tools_pdf_events
  FOR SELECT USING (current_user_role() = 'admin');
