import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";
import type { QuizAnswer, QuizCheckResponse } from "@/lib/academy/quiz-types";
import type { AcademyQuizQuestion } from "@/types/database.types";

// Único lugar que lê correct_option_id/explanation_* — essas colunas são
// bloqueadas para o papel "anon" via GRANT (123_festina_academy.sql), por
// isso usa createAdminClient() (bypassa RLS/GRANT de propósito, mesmo
// motivo do CLAUDE.md para o client admin: aqui a restrição é
// intencional e este endpoint é a exceção autorizada).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { lessonId, answers } = body as { lessonId?: unknown; answers?: unknown };

    if (typeof lessonId !== "string" || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
    }
    const safeAnswers = (answers as unknown[]).filter(
      (a): a is QuizAnswer => typeof a === "object" && a !== null && typeof (a as QuizAnswer).questionId === "string" && typeof (a as QuizAnswer).optionId === "string"
    );

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "academy-quiz-check", { maxAttempts: 60, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429 });
    }

    const supabase = await createAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const client = supabase as any;
    const { data } = await client
      .from("academy_quiz_questions")
      .select("id, correct_option_id, explanation_pt, explanation_en")
      .eq("lesson_id", lessonId);

    const questions = (data ?? []) as Pick<AcademyQuizQuestion, "id" | "correct_option_id" | "explanation_pt" | "explanation_en">[];
    if (questions.length === 0) {
      return NextResponse.json({ error: "Aula sem quiz." }, { status: 404 });
    }

    const answerByQuestion = new Map(safeAnswers.map((a) => [a.questionId, a.optionId]));
    let correctCount = 0;
    const results = questions.map((q) => {
      const selected = answerByQuestion.get(q.id);
      const correct = selected === q.correct_option_id;
      if (correct) correctCount++;
      return {
        questionId: q.id,
        correct,
        correctOptionId: q.correct_option_id,
        explanationPt: q.explanation_pt,
        explanationEn: q.explanation_en,
      };
    });

    const response: QuizCheckResponse = {
      scorePct: Math.round((correctCount / questions.length) * 100),
      results,
    };
    return NextResponse.json(response);
  } catch (err) {
    console.error("Academy quiz-check error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
