"use client";

import { useState } from "react";

// Duas abas dentro da aula: "Conteúdo" (vídeo/texto/materiais, Server
// Components passados como prop) e "Questionário" (QuizBlock). Usa
// display:none em vez de desmontar a aba inativa — assim o quiz não
// perde as respostas já marcadas ao alternar de volta pro conteúdo.
export function LessonTabs({
  contentLabel,
  quizLabel,
  contentSlot,
  quizSlot,
}: {
  contentLabel: string;
  quizLabel: string;
  contentSlot: React.ReactNode;
  quizSlot: React.ReactNode | null;
}) {
  const [tab, setTab] = useState<"content" | "quiz">("content");

  if (!quizSlot) {
    return <>{contentSlot}</>;
  }

  return (
    <div>
      <div style={{ display: "flex", gap: "0.5rem", borderBottom: "1px solid var(--site-border)", marginBottom: "1.75rem" }}>
        {(
          [
            ["content", contentLabel],
            ["quiz", quizLabel],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            style={{
              padding: "0.75rem 1.25rem",
              fontSize: "0.9375rem",
              fontWeight: 700,
              color: tab === key ? "#315E9C" : "var(--site-muted)",
              background: "none",
              border: "none",
              borderBottom: tab === key ? "2px solid #315E9C" : "2px solid transparent",
              marginBottom: "-1px",
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div style={{ display: tab === "content" ? "block" : "none" }}>{contentSlot}</div>
      <div style={{ display: tab === "quiz" ? "block" : "none" }}>{quizSlot}</div>
    </div>
  );
}
