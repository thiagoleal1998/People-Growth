import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getClientIp, checkRateLimit, looksLikeBot } from "@/lib/rate-limit";
import type { AcademyEnrollment } from "@/types/database.types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Único ponto de escrita/leitura de academy_enrollments fora do admin —
// a tabela não tem policy pública (123_festina_academy.sql/125_*.sql),
// por isso createAdminClient() aqui é o bypass intencional de RLS, não
// um descuido. Chamado tanto no submit do gate (nome+e-mail novos)
// quanto silenciosamente a cada visita, quando o navegador já tem uma
// identidade salva — nesse caso é só um upsert pra sincronizar o nome e
// buscar o progresso salvo (ver src/components/academy/EnrollGate.tsx).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, name, courseId, website, renderedAt } = body as {
      email?: unknown;
      name?: unknown;
      courseId?: unknown;
      website?: unknown;
      renderedAt?: unknown;
    };

    if (typeof email !== "string" || typeof name !== "string" || typeof courseId !== "string") {
      return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 200 || !trimmedName || trimmedName.length > 200) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    if (looksLikeBot(website, renderedAt)) {
      return NextResponse.json({ completedLessons: [], quizScores: {}, lastLessonSlug: null });
    }

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "academy-enroll", { maxAttempts: 30, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429 });
    }

    const supabase = await createAdminClient();
    const client = supabase as any;

    const { data: existing } = await client
      .from("academy_enrollments")
      .select("completed_lessons, quiz_scores, last_lesson_slug")
      .eq("email", normalizedEmail)
      .eq("course_id", courseId)
      .maybeSingle();

    if (existing) {
      const row = existing as Pick<AcademyEnrollment, "completed_lessons" | "quiz_scores" | "last_lesson_slug">;
      await client
        .from("academy_enrollments")
        .update({ name: trimmedName, updated_at: new Date().toISOString() })
        .eq("email", normalizedEmail)
        .eq("course_id", courseId);
      return NextResponse.json({
        completedLessons: row.completed_lessons ?? [],
        quizScores: row.quiz_scores ?? {},
        lastLessonSlug: row.last_lesson_slug ?? null,
      });
    }

    await client.from("academy_enrollments").insert({ email: normalizedEmail, name: trimmedName, course_id: courseId });
    return NextResponse.json({ completedLessons: [], quizScores: {}, lastLessonSlug: null });
  } catch (err) {
    console.error("Academy enroll error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
