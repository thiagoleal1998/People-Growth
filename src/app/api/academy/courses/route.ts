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

  return NextResponse.json({ courses: (data ?? []) as AcademyCourse[] });
}
