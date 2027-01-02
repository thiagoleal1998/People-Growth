"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { recordQuizScore } from "@/lib/academy/progress";
import { syncProgressToServer } from "@/lib/academy/enroll-client";
import { trackAcademyEvent } from "@/lib/academy/track";
import type { QuizCheckResponse } from "@/lib/academy/quiz-types";
import type { AcademyQuizQuestion } from "@/types/database.types";

// Pergunta sem gabarito — correct_option_id/explanation_* nunca chegam
// aqui (bloqueados por GRANT para o papel anon, ver 123_festina_academy.sql).
// A correção acontece em POST /api/academy/quiz-check.
type PublicQuizQuestion = Pick<AcademyQuizQuestion, "id" | "question_pt" | "question_en" | "options" | "order">;

export function QuizBlock({
  lessonId,
  courseId,
  courseSlug,
  lessonSlug,
  locale,
  questions,
  labels,
  onScored,
}: {
  lessonId: string;
  courseId: string;
  courseSlug: string;
  lessonSlug: string;
  locale: "pt" | "en";
  questions: PublicQuizQuestion[];
  labels: {
    title: string;
    submit: string;
    sending: string;
    retry: string;
    scorePrefix: string;
    selectAllWarning: string;
    questionOf: string;
    nextQuestion: string;
    backQuestion: string;
  };
  onScored?: (scorePct: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizCheckResponse | null>(null);
  const [sending, setSending] = useState(false);
  const [warning, setWarning] = useState(false);
  // Exibe uma pergunta por vez antes do envio — depois do envio, mostra
  // todas de uma vez para revisão (acerto/erro/explicação).
  const [step, setStep] = useState(0);

  async function handleSubmit() {
    if (Object.keys(answers).length < questions.length) {
      setWarning(true);
      return;
    }
    setWarning(false);
    setSending(true);
    try {
      const res = await fetch("/api/academy/quiz-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          answers: Object.entries(answers).map(([questionId, optionId]) => ({ questionId, optionId })),
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as QuizCheckResponse;
      setResult(data);
      recordQuizScore(courseSlug, lessonSlug, data.scorePct);
      syncProgressToServer(courseId, lessonSlug, "quiz_score", data.scorePct);
      trackAcademyEvent(courseSlug, "quiz_complete", locale);
      onScored?.(data.scorePct);
    } finally {
      setSending(false);
    }
  }

  function retry() {
    setAnswers({});
    setResult(null);
    setStep(0);
  }

  function goNext() {
    if (!answers[questions[step].id]) {
      setWarning(true);
      return;
    }
    setWarning(false);
    setStep((s) => Math.min(s + 1, questions.length - 1));
  }

  const resultByQuestion = new Map((result?.results ?? []).map((r) => [r.questionId, r]));

  function renderQuestion(q: PublicQuizQuestion, i: number) {
    const questionText = locale === "en" && q.question_en ? q.question_en : q.question_pt;
    const qResult = resultByQuestion.get(q.id);
    return (
      <div key={q.id} style={{ marginBottom: "1.5rem" }}>
        <p style={{ fontWeight: 700, color: "var(--site-text)", marginBottom: "0.625rem" }}>
          {i + 1}. {questionText}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {q.options.map((opt) => {
            const optionText = locale === "en" && opt.text_en ? opt.text_en : opt.text_pt;
            const selected = answers[q.id] === opt.id;
            const isCorrectOption = qResult && qResult.correctOptionId === opt.id;
            const isWrongSelected = qResult && selected && !qResult.correct;
            return (
              <label
                key={opt.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.625rem",
                  padding: "0.625rem 0.875rem",
                  borderRadius: "0.625rem",
                  border: `1px solid ${isCorrectOption ? "#2F7A52" : isWrongSelected ? "#C0392B" : "var(--site-border)"}`,
                  backgroundColor: selected ? "var(--site-card)" : "transparent",
                  cursor: result ? "default" : "pointer",
                  fontSize: "0.9375rem",
                  color: "var(--site-text)",
                }}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={opt.id}
                  checked={selected}
                  disabled={!!result}
                  onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt.id }))}
                />
                {optionText}
                {isCorrectOption && <CheckCircle2 size={16} color="#2F7A52" />}
                {isWrongSelected && <XCircle size={16} color="#C0392B" />}
              </label>
            );
          })}
        </div>
        {qResult && (qResult.explanationPt || qResult.explanationEn) && (
          <p style={{ fontSize: "0.875rem", color: "var(--site-muted)", marginTop: "0.5rem", lineHeight: 1.6 }}>
            {locale === "en" && qResult.explanationEn ? qResult.explanationEn : qResult.explanationPt}
          </p>
        )}
      </div>
    );
  }

  if (result) {
    return (
      <div style={{ backgroundColor: "var(--site-surface-alt)", borderRadius: "1rem", padding: "1.75rem", border: "1px solid var(--site-border)" }}>
        <h3 style={{ fontWeight: 800, fontSize: "1.125rem", color: "var(--site-text)", marginBottom: "1.25rem" }}>{labels.title}</h3>
        {questions.map((q, i) => renderQuestion(q, i))}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <p style={{ fontWeight: 700, color: "var(--site-text)" }}>
            {labels.scorePrefix} {result.scorePct}%
          </p>
          <button
            type="button"
            onClick={retry}
            style={{ border: "1px solid var(--site-border-strong)", backgroundColor: "transparent", color: "var(--site-text)", padding: "0.5rem 1rem", borderRadius: "0.5rem", fontWeight: 600, cursor: "pointer" }}
          >
            {labels.retry}
          </button>
        </div>
      </div>
    );
  }

  const isLast = step === questions.length - 1;

  return (
    <div style={{ backgroundColor: "var(--site-surface-alt)", borderRadius: "1rem", padding: "1.75rem", border: "1px solid var(--site-border)" }}>
      <h3 style={{ fontWeight: 800, fontSize: "1.125rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{labels.title}</h3>
      {questions.length > 1 && (
        <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--site-faint)", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "1.25rem" }}>
          {labels.questionOf.replace("{current}", String(step + 1)).replace("{total}", String(questions.length))}
        </p>
      )}

      {renderQuestion(questions[step], step)}

      {warning && <p style={{ color: "#C0392B", fontSize: "0.875rem", marginBottom: "0.75rem" }}>{labels.selectAllWarning}</p>}

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            style={{ border: "1px solid var(--site-border-strong)", backgroundColor: "transparent", color: "var(--site-text)", padding: "0.75rem 1.25rem", borderRadius: "0.625rem", fontWeight: 600, cursor: "pointer" }}
          >
            {labels.backQuestion}
          </button>
        )}
        {isLast ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={sending}
            style={{ backgroundColor: "#315E9C", color: "white", border: "none", padding: "0.75rem 1.5rem", borderRadius: "0.625rem", fontWeight: 700, cursor: sending ? "default" : "pointer", opacity: sending ? 0.7 : 1 }}
          >
            {sending ? labels.sending : labels.submit}
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            style={{ backgroundColor: "#315E9C", color: "white", border: "none", padding: "0.75rem 1.5rem", borderRadius: "0.625rem", fontWeight: 700, cursor: "pointer" }}
          >
            {labels.nextQuestion}
          </button>
        )}
      </div>
    </div>
  );
}
