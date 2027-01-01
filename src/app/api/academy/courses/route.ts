import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { AcademyCourse } from "@/types/database.types";

// Leitura pública do catálogo — RLS já restringe a status 'active'/
// 'coming_soon' (123_festina_academy.sql), por isso usa createClient()
// (respeita RLS), não createAdminClient(). Consumido pelo catálogo
// (busca/filtro no cliente) e por /academy/meus-cursos.
export const revalidate = 300;

export async function GET() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data, error } = await client
    .from("academy_courses")
    .select("id, slug, title_pt, title_en, subtitle_pt, subtitle_en, description_pt, description_en, category, level, estimated_hours, cover_image, status, order")
    .order("order");

  if (error) {
    return NextResponse.json({ error: "Erro ao carregar cursos." }, { status: 500 });
  }

  const courses = (data ?? []) as AcademyCourse[];

  // Contagem de aulas publicadas por curso — agregada em memória (catálogo
  // é pequeno) em vez de uma view SQL, só para exibir "N aulas" no card e
  // calcular o progresso em "Meus cursos".
  const courseIds = courses.map((c) => c.id);
  const { data: modulesData } = courseIds.length
    ? await client.from("academy_modules").select("id, course_id").in("course_id", courseIds)
    : { data: [] };
  const modules = (modulesData ?? []) as { id: string; course_id: string }[];
  const moduleIds = modules.map((m) => m.id);
  const { data: lessonsData } = moduleIds.length
    ? await client.from("academy_lessons").select("module_id").in("module_id", moduleIds).eq("status", "published")
    : { data: [] };
  const lessons = (lessonsData ?? []) as { module_id: string }[];
  const moduleIdToCourseId = new Map(modules.map((m) => [m.id, m.course_id]));
  const lessonCountByCourse = new Map<string, number>();
  for (const l of lessons) {
    const courseId = moduleIdToCourseId.get(l.module_id);
    if (!courseId) continue;
    lessonCountByCourse.set(courseId, (lessonCountByCourse.get(courseId) ?? 0) + 1);
  }

  const coursesWithCounts = courses.map((c) => ({ ...c, lesson_count: lessonCountByCourse.get(c.id) ?? 0 }));

  return NextResponse.json({ courses: coursesWithCounts });
}
