-- Certificados de conclusão da Festina Academy — dois modelos (cursos
-- gratuitos e cursos pagos, este último preparado para quando existir um
-- curso pago com aulas/conclusão de verdade; hoje só o modelo "free" chega
-- a ser emitido) com até três assinaturas: instrutor do curso (colunista
-- vinculado), o CCAO (sniffado via o mesmo role_pt/role_en/org_chart_role
-- já usado em OrganogramaCard.tsx) e o aluno — se o instrutor for o
-- próprio CCAO, o PDF usa só duas assinaturas (ver src/lib/academy/
-- certificate.ts), evitando duplicar.

ALTER TABLE columnists ADD COLUMN signature_url TEXT;

ALTER TABLE academy_courses ADD COLUMN instructor_columnist_id uuid REFERENCES columnists(id) ON DELETE SET NULL;
-- Nota mínima (%) exigida em todo quiz de aula do curso para liberar o
-- certificado, além de concluir 100% das aulas — ver
-- src/lib/academy/certificate.ts:isCertificateEligible.
ALTER TABLE academy_courses ADD COLUMN certificate_min_quiz_score numeric NOT NULL DEFAULT 70;

-- Guardado na primeira emissão (não no download) pra repetir o mesmo
-- "em {{date}}" em downloads futuros do mesmo certificado, em vez de usar
-- a data do clique a cada vez.
ALTER TABLE academy_enrollments ADD COLUMN certificate_issued_at timestamptz;

CREATE TABLE academy_certificate_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL UNIQUE CHECK (kind IN ('free', 'paid')),
  title_pt TEXT NOT NULL,
  title_en TEXT,
  -- Texto corrido com placeholders {{student_name}}, {{course_title}},
  -- {{hours}} e {{date}}, interpolados em src/lib/academy/certificate.ts.
  body_pt TEXT NOT NULL,
  body_en TEXT,
  accent_color TEXT NOT NULL DEFAULT '#315E9C',
  ccao_label_pt TEXT,
  ccao_label_en TEXT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE academy_certificate_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin manages academy_certificate_templates" ON academy_certificate_templates
  FOR ALL USING (current_user_role() = 'admin') WITH CHECK (current_user_role() = 'admin');

INSERT INTO academy_certificate_templates (kind, title_pt, title_en, body_pt, body_en, ccao_label_pt, ccao_label_en) VALUES
(
  'free',
  'Certificado de Conclusão',
  'Certificate of Completion',
  'Certificamos que {{student_name}} concluiu com êxito o curso gratuito "{{course_title}}", com carga horária de {{hours}}, oferecido pela Festina Academy, em {{date}}.',
  'This certifies that {{student_name}} has successfully completed the free course "{{course_title}}", with a workload of {{hours}}, offered by Festina Academy, on {{date}}.',
  'CCAO, Festina Academy',
  'CCAO, Festina Academy'
),
(
  'paid',
  'Certificado de Conclusão',
  'Certificate of Completion',
  'Certificamos que {{student_name}} concluiu com êxito o curso "{{course_title}}", com carga horária de {{hours}}, em {{date}}.',
  'This certifies that {{student_name}} has successfully completed the course "{{course_title}}", with a workload of {{hours}}, on {{date}}.',
  'CCAO, Festina Academy',
  'CCAO, Festina Academy'
);
