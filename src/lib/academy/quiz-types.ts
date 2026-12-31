// Tipos compartilhados entre o quiz no cliente (lê pergunta/alternativas,
// sem gabarito — ver GRANT em 123_festina_academy.sql) e a rota de
// correção POST /api/academy/quiz-check (único lugar que enxerga o
// gabarito, via createAdminClient()).
export type QuizAnswer = { questionId: string; optionId: string };

export type QuizCheckRequest = { lessonId: string; answers: QuizAnswer[] };

export type QuizQuestionResult = {
  questionId: string;
  correct: boolean;
  correctOptionId: string;
  explanationPt: string | null;
  explanationEn: string | null;
};

export type QuizCheckResponse = { scorePct: number; results: QuizQuestionResult[] };
