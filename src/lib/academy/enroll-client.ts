// Chamadas de cliente pros dois endpoints de matrícula/progresso —
// usadas pelo EnrollGate (matrícula) e por LessonCompleteButton/
// QuizBlock (sincronizar uma ação já aplicada localmente). Ambas são
// best-effort: se a rede falhar, o cache local (progress.ts) já foi
// atualizado e a UI segue normalmente — a próxima sincronização bem
// sucedida corrige o servidor.
import { loadIdentity } from "./identity";

export type EnrollResult = {
  completedLessons: string[];
  quizScores: Record<string, number>;
  lastLessonSlug: string | null;
};

export async function enroll(courseId: string, name: string, email: string, website?: string, renderedAt?: number): Promise<EnrollResult | null> {
  try {
    const res = await fetch("/api/academy/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, courseId, website, renderedAt }),
    });
    if (!res.ok) return null;
    return (await res.json()) as EnrollResult;
  } catch {
    return null;
  }
}

export function syncProgressToServer(courseId: string, lessonSlug: string, type: "lesson_complete" | "quiz_score", scorePct?: number): void {
  const identity = loadIdentity();
  if (!identity) return;
  fetch("/api/academy/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: identity.email, courseId, lessonSlug, type, scorePct }),
  }).catch(() => {
    // best-effort — o cache local já refletiu a ação, ver progress.ts
  });
}
