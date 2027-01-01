-- Festina Academy — captura de nome/e-mail antes de iniciar um curso,
-- com progresso guardado no servidor por e-mail (em vez de só
-- localStorage como em 123_festina_academy.sql) para funcionar em
-- qualquer navegador/dispositivo, virando lead-gen no mesmo passo.
--
-- Sem conta de aluno real (sem senha/login) — só um gate leve de
-- nome+e-mail guardado no navegador (ver src/lib/academy/identity.ts),
-- então toda leitura/escrita passa por createAdminClient() nas rotas
-- /api/academy/enroll e /api/academy/progress, nunca por uma policy
-- pública de anon/authenticated — mesmo raciocínio de academy_events
-- (123_festina_academy.sql): só o admin tem policy de leitura, o resto
-- é bypass de RLS intencional via service role.
CREATE TABLE academy_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  course_id uuid NOT NULL REFERENCES academy_courses(id) ON DELETE CASCADE,
  completed_lessons jsonb NOT NULL DEFAULT '[]'::jsonb,
  quiz_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_lesson_slug TEXT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email, course_id)
);

CREATE INDEX academy_enrollments_email_idx ON academy_enrollments(email);
CREATE INDEX academy_enrollments_course_id_idx ON academy_enrollments(course_id);

ALTER TABLE academy_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can read academy_enrollments" ON academy_enrollments
  FOR SELECT USING (current_user_role() = 'admin');
