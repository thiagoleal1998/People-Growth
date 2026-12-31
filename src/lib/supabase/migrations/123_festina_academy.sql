-- Festina Academy — terceiro produto digital gratuito do grupo, depois do
-- Festina Tools e do Festina AI Lab. Plataforma de cursos gratuitos
-- (curso -> módulo -> aula), com quiz de múltipla escolha, progresso só em
-- localStorage (não existe conta de aluno no projeto — ver nota abaixo) e
-- eventos anônimos de uso.
--
-- NÃO confundir com a tabela "courses" (migração 001): aquela é uma
-- vitrine de cursos PAGOS "em breve" (tem campo price, página /cursos só
-- mostra "avise-me" via newsletter, sem aula nenhuma) — produto diferente,
-- não reaproveitado aqui.

CREATE TABLE academy_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_pt TEXT NOT NULL,
  title_en TEXT,
  subtitle_pt TEXT,
  subtitle_en TEXT,
  description_pt TEXT,
  description_en TEXT,
  category TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  objectives_pt TEXT,
  objectives_en TEXT,
  audience_pt TEXT,
  audience_en TEXT,
  prerequisites_pt TEXT,
  prerequisites_en TEXT,
  estimated_hours NUMERIC,
  author_pt TEXT,
  author_en TEXT,
  reviewed_at DATE,
  cover_image TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'coming_soon', 'active')),
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX academy_courses_status_idx ON academy_courses(status);
CREATE INDEX academy_courses_category_idx ON academy_courses(category);

ALTER TABLE academy_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read public academy_courses" ON academy_courses
  FOR SELECT USING (status IN ('active', 'coming_soon'));

CREATE POLICY "Admin can read all academy_courses" ON academy_courses
  FOR SELECT USING (current_user_role() = 'admin');

CREATE POLICY "Admin can insert academy_courses" ON academy_courses
  FOR INSERT WITH CHECK (current_user_role() = 'admin');

CREATE POLICY "Admin can update academy_courses" ON academy_courses
  FOR UPDATE USING (current_user_role() = 'admin');

CREATE POLICY "Admin can delete academy_courses" ON academy_courses
  FOR DELETE USING (current_user_role() = 'admin');

-- ---------------------------------------------------------------------

CREATE TABLE academy_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES academy_courses(id) ON DELETE CASCADE,
  title_pt TEXT NOT NULL,
  title_en TEXT,
  objectives_pt TEXT,
  objectives_en TEXT,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX academy_modules_course_id_idx ON academy_modules(course_id);

ALTER TABLE academy_modules ENABLE ROW LEVEL SECURITY;

-- Módulo é só estrutura (título/ordem) — segue a visibilidade do curso-pai,
-- sem seu próprio status.
CREATE POLICY "Anyone can read modules of public academy_courses" ON academy_modules
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM academy_courses c WHERE c.id = course_id AND c.status IN ('active', 'coming_soon'))
  );

CREATE POLICY "Admin can read all academy_modules" ON academy_modules
  FOR SELECT USING (current_user_role() = 'admin');

CREATE POLICY "Admin can insert academy_modules" ON academy_modules
  FOR INSERT WITH CHECK (current_user_role() = 'admin');

CREATE POLICY "Admin can update academy_modules" ON academy_modules
  FOR UPDATE USING (current_user_role() = 'admin');

CREATE POLICY "Admin can delete academy_modules" ON academy_modules
  FOR DELETE USING (current_user_role() = 'admin');

-- ---------------------------------------------------------------------

CREATE TABLE academy_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL REFERENCES academy_modules(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title_pt TEXT NOT NULL,
  title_en TEXT,
  content_pt TEXT,
  content_en TEXT,
  video_url TEXT,
  video_poster_url TEXT,
  video_vtt_url TEXT,
  video_duration_seconds INTEGER,
  transcript_pt TEXT,
  transcript_en TEXT,
  materials jsonb NOT NULL DEFAULT '[]'::jsonb,
  -- Roteiro/storyboard de produção — nunca exposto na página pública (ver
  -- GRANT abaixo), é referência interna de quem vai gravar a videoaula.
  production_notes TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (module_id, slug)
);

CREATE INDEX academy_lessons_module_id_idx ON academy_lessons(module_id);
CREATE INDEX academy_lessons_status_idx ON academy_lessons(status);

ALTER TABLE academy_lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published academy_lessons" ON academy_lessons
  FOR SELECT USING (
    status = 'published'
    AND EXISTS (
      SELECT 1 FROM academy_modules m JOIN academy_courses c ON c.id = m.course_id
      WHERE m.id = module_id AND c.status = 'active'
    )
  );

CREATE POLICY "Admin can read all academy_lessons" ON academy_lessons
  FOR SELECT USING (current_user_role() = 'admin');

CREATE POLICY "Admin can insert academy_lessons" ON academy_lessons
  FOR INSERT WITH CHECK (current_user_role() = 'admin');

CREATE POLICY "Admin can update academy_lessons" ON academy_lessons
  FOR UPDATE USING (current_user_role() = 'admin');

CREATE POLICY "Admin can delete academy_lessons" ON academy_lessons
  FOR DELETE USING (current_user_role() = 'admin');

-- production_notes é conteúdo de produção interna (roteiro/storyboard),
-- nunca deve sair pela leitura pública anônima — mesmo padrão de
-- column-grant já usado para comments/internal_tickets/columnists
-- (021/022/112_*.sql), aplicado aqui a SELECT em vez de UPDATE.
REVOKE SELECT ON academy_lessons FROM anon;
GRANT SELECT (
  id, module_id, slug, title_pt, title_en, content_pt, content_en,
  video_url, video_poster_url, video_vtt_url, video_duration_seconds,
  transcript_pt, transcript_en, materials, status, "order",
  created_at, updated_at
) ON academy_lessons TO anon;

-- ---------------------------------------------------------------------

CREATE TABLE academy_quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES academy_courses(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES academy_lessons(id) ON DELETE CASCADE,
  question_pt TEXT NOT NULL,
  question_en TEXT,
  -- [{ "id": "a", "text_pt": "...", "text_en": "..." }, ...]
  options jsonb NOT NULL,
  correct_option_id TEXT NOT NULL,
  explanation_pt TEXT,
  explanation_en TEXT,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX academy_quiz_questions_course_id_idx ON academy_quiz_questions(course_id);
CREATE INDEX academy_quiz_questions_lesson_id_idx ON academy_quiz_questions(lesson_id);

ALTER TABLE academy_quiz_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read quiz of published lessons" ON academy_quiz_questions
  FOR SELECT USING (
    (lesson_id IS NULL AND EXISTS (SELECT 1 FROM academy_courses c WHERE c.id = course_id AND c.status = 'active'))
    OR EXISTS (SELECT 1 FROM academy_lessons l WHERE l.id = lesson_id AND l.status = 'published')
  );

CREATE POLICY "Admin can read all academy_quiz_questions" ON academy_quiz_questions
  FOR SELECT USING (current_user_role() = 'admin');

CREATE POLICY "Admin can insert academy_quiz_questions" ON academy_quiz_questions
  FOR INSERT WITH CHECK (current_user_role() = 'admin');

CREATE POLICY "Admin can update academy_quiz_questions" ON academy_quiz_questions
  FOR UPDATE USING (current_user_role() = 'admin');

CREATE POLICY "Admin can delete academy_quiz_questions" ON academy_quiz_questions
  FOR DELETE USING (current_user_role() = 'admin');

-- O gabarito (correct_option_id) e a explicação nunca podem sair pela
-- leitura pública anônima — o quiz é corrigido no servidor via
-- /api/academy/quiz-check (createAdminClient(), bypassa RLS/GRANT de
-- propósito). Mesmo padrão de column-grant de 021/022/112_*.sql.
REVOKE SELECT ON academy_quiz_questions FROM anon;
GRANT SELECT (
  id, course_id, lesson_id, question_pt, question_en, options, "order",
  created_at, updated_at
) ON academy_quiz_questions TO anon;

-- ---------------------------------------------------------------------

-- Evento anônimo de uso (visualização/início/conclusão de curso, aula
-- concluída, quiz respondido, lead B2B enviado, clique em ferramenta
-- relacionada) — mesmo molde de ai_lab_tool_events (122_ai_lab.sql).
CREATE TABLE academy_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_slug TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'course_view', 'course_start', 'lesson_complete', 'quiz_complete',
    'course_complete', 'business_lead_submit', 'related_tool_click'
  )),
  locale TEXT NOT NULL CHECK (locale IN ('pt', 'en')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX academy_events_course_slug_idx ON academy_events(course_slug);
CREATE INDEX academy_events_created_at_idx ON academy_events(created_at);

ALTER TABLE academy_events ENABLE ROW LEVEL SECURITY;

-- Inserts só acontecem via createAdminClient() (bypassa RLS) a partir da
-- rota pública /api/track/academy — esta política só cobre leitura admin.
CREATE POLICY "Admin can read academy_events" ON academy_events
  FOR SELECT USING (current_user_role() = 'admin');
