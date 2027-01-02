"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { loadCourseProgress } from "@/lib/academy/progress";
import { QuizBlock } from "@/components/academy/QuizBlock";
import { LessonCompleteButton } from "@/components/academy/LessonCompleteButton";
import type { PublicQuizQuestion, LessonNavItem } from "@/lib/academy/queries";

// Reúne as abas Conteúdo/Questionário, o botão "concluir" e a navegação
// anterior/próxima num único client component (em vez dos antigos
// LessonTabs + QuizBlock + LessonCompleteButton soltos na página) porque
// a aprovação no quiz precisa travar tanto "concluir" quanto "próxima
// aula" — decisão explícita do usuário: sem o quiz aprovado (nota mínima
// de certificate_min_quiz_score, mesmo limiar já usado pro certificado),
// o aluno não avança, e ambos os controles só abrem a aba do questionário.
export function LessonInteractionPanel({
  lessonId,
  courseId,
  courseSlug,
  lessonSlug,
  locale,
  questions,
  minScorePct,
  contentSlot,
  prevLesson,
  nextLesson,
  labels,
}: {
  lessonId: string;
  courseId: string;
  courseSlug: string;
  lessonSlug: string;
  locale: "pt" | "en";
  questions: PublicQuizQuestion[];
  minScorePct: number;
  contentSlot: React.ReactNode;
  prevLesson: LessonNavItem | null;
  nextLesson: LessonNavItem | null;
  labels: {
    tabContent: string;
    tabQuiz: string;
    markComplete: string;
    completed: string;
    prevLesson: string;
    nextLesson: string;
    quizGateHint: string;
    quizTitle: string;
    quizSubmit: string;
    quizSending: string;
    quizRetry: string;
    quizScorePrefix: string;
    quizSelectAllWarning: string;
    quizQuestionOf: string;
    quizNextQuestion: string;
    quizBackQuestion: string;
  };
}) {
  const hasQuiz = questions.length > 0;
  const [tab, setTab] = useState<"content" | "quiz">("content");
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [gateHint, setGateHint] = useState(false);

  useEffect(() => {
    const progress = loadCourseProgress(courseSlug);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setQuizScore(progress.quizScores[lessonSlug] ?? null);
  }, [courseSlug, lessonSlug]);

  const quizPassed = !hasQuiz || (quizScore !== null && quizScore >= minScorePct);

  function goToQuizGate() {
    setTab("quiz");
    setGateHint(true);
  }

  function guardedNextClick(e: React.MouseEvent) {
    if (!quizPassed) {
      e.preventDefault();
      goToQuizGate();
    }
  }

  const tabButtonStyle = (active: boolean): React.CSSProperties => ({
    padding: "0.75rem 1.25rem",
    fontSize: "0.9375rem",
    fontWeight: 700,
    color: active ? "#315E9C" : "var(--site-muted)",
    background: "none",
    border: "none",
    borderBottom: active ? "2px solid #315E9C" : "2px solid transparent",
    marginBottom: "-1px",
    cursor: "pointer",
  });

  const navLinkStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.375rem",
    color: "var(--site-text)",
    textDecoration: "none",
    fontSize: "0.875rem",
    fontWeight: 600,
  };

  return (
    <div>
      {hasQuiz ? (
        <div style={{ display: "flex", gap: "0.5rem", borderBottom: "1px solid var(--site-border)", marginBottom: "1.75rem" }}>
          <button type="button" onClick={() => setTab("content")} style={tabButtonStyle(tab === "content")}>
            {labels.tabContent}
          </button>
          <button type="button" onClick={() => setTab("quiz")} style={tabButtonStyle(tab === "quiz")}>
            {labels.tabQuiz}
          </button>
        </div>
      ) : null}

      <div style={{ display: tab === "content" ? "block" : "none" }}>{contentSlot}</div>

      {hasQuiz && (
        <div style={{ display: tab === "quiz" ? "block" : "none" }}>
          {gateHint && !quizPassed && <p style={{ color: "#C0392B", fontSize: "0.875rem", marginBottom: "1rem" }}>{labels.quizGateHint}</p>}
          <QuizBlock
            lessonId={lessonId}
            courseId={courseId}
            courseSlug={courseSlug}
            lessonSlug={lessonSlug}
            locale={locale}
            questions={questions}
            onScored={(pct) => {
              setQuizScore(pct);
              if (pct >= minScorePct) setGateHint(false);
            }}
            labels={{
              title: labels.quizTitle,
              submit: labels.quizSubmit,
              sending: labels.quizSending,
              retry: labels.quizRetry,
              scorePrefix: labels.quizScorePrefix,
              selectAllWarning: labels.quizSelectAllWarning,
              questionOf: labels.quizQuestionOf,
              nextQuestion: labels.quizNextQuestion,
              backQuestion: labels.quizBackQuestion,
            }}
          />
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--site-border)", flexWrap: "wrap", gap: "1rem" }}>
        <LessonCompleteButton
          courseId={courseId}
          courseSlug={courseSlug}
          lessonSlug={lessonSlug}
          locale={locale}
          label={labels.markComplete}
          completedLabel={labels.completed}
          locked={!quizPassed}
          onLockedClick={goToQuizGate}
        />
        <div style={{ display: "flex", gap: "1rem" }}>
          {prevLesson && (
            <Link href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug: courseSlug, aula: prevLesson.slug } }} style={navLinkStyle}>
              <ChevronLeft size={16} /> {labels.prevLesson}
            </Link>
          )}
          {nextLesson && (
            <Link
              href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug: courseSlug, aula: nextLesson.slug } }}
              onClick={guardedNextClick}
              style={navLinkStyle}
            >
              {labels.nextLesson} <ChevronRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
