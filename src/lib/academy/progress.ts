// Cache local do progresso de curso, por chave de curso — a fonte da
// verdade agora é o servidor (academy_enrollments, ver EnrollGate.tsx e
// /api/academy/progress), identificado pelo e-mail em
// src/lib/academy/identity.ts. Este módulo continua guardando uma cópia
// em localStorage (mesmo espírito de
// src/lib/ai-lab/biblioteca-prompts/favorites.ts) pra LessonSidebarNav/
// StartOrContinueCourseButton/MeusCursosClient lerem sem precisar de
// fetch próprio — o EnrollGate sobrescreve essa cópia com a resposta do
// servidor a cada visita via setCourseProgress().
export type CourseProgress = {
  completedLessons: string[]; // slugs de aula
  quizScores: Record<string, number>; // slug de aula -> % de acerto (0-100)
};

const KEY_PREFIX = "academy:progress:";
const EMPTY: CourseProgress = { completedLessons: [], quizScores: {} };

function keyFor(courseSlug: string): string {
  return `${KEY_PREFIX}${courseSlug}`;
}

export function loadCourseProgress(courseSlug: string): CourseProgress {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(keyFor(courseSlug));
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<CourseProgress>;
    return { completedLessons: parsed.completedLessons ?? [], quizScores: parsed.quizScores ?? {} };
  } catch {
    return EMPTY;
  }
}

function save(courseSlug: string, progress: CourseProgress): void {
  try {
    window.localStorage.setItem(keyFor(courseSlug), JSON.stringify(progress));
  } catch {
    // localStorage indisponível (modo privado/cota cheia) — segue sem persistir
  }
}

export function markLessonComplete(courseSlug: string, lessonSlug: string): CourseProgress {
  const current = loadCourseProgress(courseSlug);
  if (current.completedLessons.includes(lessonSlug)) return current;
  const next = { ...current, completedLessons: [...current.completedLessons, lessonSlug] };
  save(courseSlug, next);
  return next;
}

export function recordQuizScore(courseSlug: string, lessonSlug: string, scorePct: number): CourseProgress {
  const current = loadCourseProgress(courseSlug);
  const next = { ...current, quizScores: { ...current.quizScores, [lessonSlug]: scorePct } };
  save(courseSlug, next);
  return next;
}

// Sobrescreve o cache local com o progresso vindo do servidor (resposta
// de /api/academy/enroll ou /api/academy/progress) — chamado pelo
// EnrollGate a cada visita, pra refletir o que foi feito em outro
// dispositivo sob o mesmo e-mail.
export function setCourseProgress(courseSlug: string, progress: CourseProgress): void {
  save(courseSlug, progress);
}

// Lista todos os cursos com progresso salvo neste navegador — usado por
// /academy/meus-cursos para montar "em andamento/concluído" sem conta.
export function listTrackedCourseSlugs(): string[] {
  if (typeof window === "undefined") return [];
  const slugs: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(KEY_PREFIX)) slugs.push(key.slice(KEY_PREFIX.length));
    }
  } catch {
    return [];
  }
  return slugs;
}

export function clearCourseProgress(courseSlug: string): void {
  try {
    window.localStorage.removeItem(keyFor(courseSlug));
  } catch {
    // ignore
  }
}
