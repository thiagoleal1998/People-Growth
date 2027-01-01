import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";
import type { AcademyEnrollment } from "@/types/database.types";

// Atualiza o progresso já matriculado (ver /api/academy/enroll) — exige
// que a matrícula já exista (email+courseId), nunca cria uma aqui, pra
// garantir que todo progresso tenha passado pelo gate de nome/e-mail.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, courseId, lessonSlug, type, scorePct } = body as {
      email?: unknown;
      courseId?: unknown;
      lessonSlug?: unknown;
      type?: unknown;
      scorePct?: unknown;
    };

    if (
      typeof email !== "string" ||
      typeof courseId !== "string" ||
      typeof lessonSlug !== "string" ||
      (type !== "lesson_complete" && type !== "quiz_score")
    ) {
      return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
    }
    if (type === "quiz_score" && (typeof scorePct !== "number" || !Number.isFinite(scorePct) || scorePct < 0 || scorePct > 100)) {
      return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
    }
    const normalizedEmail = email.trim().toLowerCase();

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "academy-progress", { maxAttempts: 120, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429 });
    }

    const supabase = await createAdminClient();
    const client = supabase as any;

    const { data: existing } = await client
      .from("academy_enrollments")
      .select("completed_lessons, quiz_scores")
      .eq("email", normalizedEmail)
      .eq("course_id", courseId)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Matrícula não encontrada." }, { status: 404 });
    }
    const row = existing as Pick<AcademyEnrollment, "completed_lessons" | "quiz_scores">;
    const completedLessons = row.completed_lessons ?? [];
    const quizScores = row.quiz_scores ?? {};

    const update: Record<string, unknown> = { last_lesson_slug: lessonSlug, updated_at: new Date().toISOString() };
    if (type === "lesson_complete" && !completedLessons.includes(lessonSlug)) {
      update.completed_lessons = [...completedLessons, lessonSlug];
    }
    if (type === "quiz_score") {
      update.quiz_scores = { ...quizScores, [lessonSlug]: scorePct };
    }

    await client.from("academy_enrollments").update(update).eq("email", normalizedEmail).eq("course_id", courseId);

    return NextResponse.json({
      completedLessons: (update.completed_lessons as string[] | undefined) ?? completedLessons,
      quizScores: (update.quiz_scores as Record<string, number> | undefined) ?? quizScores,
    });
  } catch (err) {
    console.error("Academy progress error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
