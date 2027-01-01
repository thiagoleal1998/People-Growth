// Consultas públicas de curso/módulo/aula, usadas pela página do curso, da
// aula e pelo sitemap — centralizadas aqui para não repetir a mesma busca
// em vários arquivos. Sempre via createClient() (respeita RLS/GRANT, ver
// 123_festina_academy.sql) — nunca createAdminClient() aqui, não é um
// caso de escrita pública nem de leitura legitimamente bloqueada por RLS.
import { createClient } from "@/lib/supabase/server";
import type { AcademyCourse, AcademyLesson, AcademyModule, AcademyQuizQuestion } from "@/types/database.types";

export type CourseModuleWithLessons = AcademyModule & {
  lessons: Pick<AcademyLesson, "id" | "slug" | "title_pt" | "title_en" | "order" | "status">[];
};

export type PublicCourseDetail = AcademyCourse & { modules: CourseModuleWithLessons[] };

export async function getPublicCourseDetail(slug: string): Promise<PublicCourseDetail | null> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const { data: course } = await client.from("academy_courses").select("*").eq("slug", slug).maybeSingle();
  if (!course) return null;

  const { data: modules } = await client
    .from("academy_modules")
    .select("*")
    .eq("course_id", course.id)
    .order("order");

  const moduleIds = (modules ?? []).map((m: AcademyModule) => m.id);
  const { data: lessons } = moduleIds.length
    ? await client
        .from("academy_lessons")
        .select("id, module_id, slug, title_pt, title_en, order, status")
        .in("module_id", moduleIds)
        .order("order")
    : { data: [] };

  const modulesWithLessons: CourseModuleWithLessons[] = (modules ?? []).map((m: AcademyModule) => ({
    ...m,
    lessons: (lessons ?? []).filter((l: { module_id: string }) => l.module_id === m.id),
  }));

  return { ...(course as AcademyCourse), modules: modulesWithLessons };
}

// Colunas seguras (sem production_notes) — mesma lista do GRANT em
// 123_festina_academy.sql, mantida em sincronia manualmente.
const PUBLIC_LESSON_COLUMNS =
  "id, module_id, slug, title_pt, title_en, content_pt, content_en, video_url, video_poster_url, video_vtt_url, video_duration_seconds, transcript_pt, transcript_en, materials, status, order, created_at, updated_at";

const PUBLIC_QUIZ_COLUMNS = "id, course_id, lesson_id, question_pt, question_en, options, order";

export type PublicQuizQuestion = Pick<AcademyQuizQuestion, "id" | "course_id" | "lesson_id" | "question_pt" | "question_en" | "options" | "order">;

export type LessonNavItem = { slug: string; title_pt: string; title_en: string | null };
export type LessonModuleNav = { id: string; title_pt: string; title_en: string | null; lessons: LessonNavItem[] };

export type LessonWithNav = {
  course: AcademyCourse;
  lesson: Omit<AcademyLesson, "production_notes">;
  quizQuestions: PublicQuizQuestion[];
  prevLesson: LessonNavItem | null;
  nextLesson: LessonNavItem | null;
  // Currículo completo (só aulas publicadas) — usado pela barra lateral
  // de navegação da página da aula (estilo "course player" Udemy/Hotmart).
  courseModules: LessonModuleNav[];
};

export async function getPublicLesson(courseSlug: string, lessonSlug: string): Promise<LessonWithNav | null> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const { data: course } = await client.from("academy_courses").select("*").eq("slug", courseSlug).maybeSingle();
  if (!course) return null;

  const { data: modules } = await client.from("academy_modules").select("id, title_pt, title_en, order").eq("course_id", course.id).order("order");
  const moduleList = (modules ?? []) as { id: string; title_pt: string; title_en: string | null; order: number }[];
  const moduleIds = moduleList.map((m) => m.id);
  if (moduleIds.length === 0) return null;

  const { data: allLessons } = await client
    .from("academy_lessons")
    .select(PUBLIC_LESSON_COLUMNS)
    .in("module_id", moduleIds)
    .eq("status", "published")
    .order("order");

  // allLessons já vem ordenada por "order" dentro de cada módulo; para
  // ordem global curso-inteiro, junta na ordem dos módulos.
  const flatLessons: Omit<AcademyLesson, "production_notes">[] = moduleIds.flatMap((mid: string) =>
    (allLessons ?? []).filter((l: { module_id: string }) => l.module_id === mid)
  );

  const idx = flatLessons.findIndex((l) => l.slug === lessonSlug);
  if (idx === -1) return null;
  const lesson = flatLessons[idx];

  const { data: quizData } = await client
    .from("academy_quiz_questions")
    .select(PUBLIC_QUIZ_COLUMNS)
    .eq("lesson_id", lesson.id)
    .order("order");

  const courseModules: LessonModuleNav[] = moduleList
    .map((m) => ({
      id: m.id,
      title_pt: m.title_pt,
      title_en: m.title_en,
      lessons: flatLessons.filter((l) => l.module_id === m.id).map((l) => ({ slug: l.slug, title_pt: l.title_pt, title_en: l.title_en })),
    }))
    .filter((m) => m.lessons.length > 0);

  return {
    course: course as AcademyCourse,
    lesson,
    quizQuestions: (quizData ?? []) as PublicQuizQuestion[],
    prevLesson: idx > 0 ? flatLessons[idx - 1] : null,
    nextLesson: idx < flatLessons.length - 1 ? flatLessons[idx + 1] : null,
    courseModules,
  };
}
