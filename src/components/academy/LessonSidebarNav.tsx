"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { pickLocale } from "@/lib/locale-content";
import { loadCourseProgress } from "@/lib/academy/progress";
import type { LessonModuleNav } from "@/lib/academy/queries";

// Navegador de currículo estilo "course player" (Udemy/Hotmart): lista
// todos os módulos/aulas publicadas do curso, marca a aula atual e as já
// concluídas (localStorage) e permite pular direto para qualquer aula.
export function LessonSidebarNav({
  courseSlug,
  currentLessonSlug,
  modules,
  locale,
  title,
}: {
  courseSlug: string;
  currentLessonSlug: string;
  modules: LessonModuleNav[];
  locale: "pt" | "en";
  title: string;
}) {
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setCompleted(loadCourseProgress(courseSlug).completedLessons);
  }, [courseSlug]);

  return (
    <nav
      aria-label={title}
      style={{
        position: "sticky",
        top: "4.5rem",
        backgroundColor: "var(--site-card)",
        borderRadius: "1rem",
        border: "1px solid var(--site-border)",
        overflow: "hidden",
        maxHeight: "calc(100vh - 6rem)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--site-border)", fontWeight: 800, fontSize: "0.9375rem", color: "var(--site-text)" }}>{title}</div>
      <div style={{ overflowY: "auto" }}>
        {modules.map((mod, mi) => {
          const modTitle = pickLocale(locale, mod.title_pt, mod.title_en) ?? mod.title_pt;
          return (
            <div key={mod.id}>
              <div style={{ padding: "0.75rem 1.25rem 0.375rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--site-faint)", textTransform: "uppercase", letterSpacing: "0.03em" }}>
                {mi + 1}. {modTitle}
              </div>
              {mod.lessons.map((lesson) => {
                const isCurrent = lesson.slug === currentLessonSlug;
                const isDone = completed.includes(lesson.slug);
                const lessonTitle = pickLocale(locale, lesson.title_pt, lesson.title_en) ?? lesson.title_pt;
                return (
                  <Link
                    key={lesson.slug}
                    href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug: courseSlug, aula: lesson.slug } }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.625rem",
                      padding: "0.625rem 1.25rem",
                      textDecoration: "none",
                      fontSize: "0.875rem",
                      fontWeight: isCurrent ? 700 : 500,
                      color: isCurrent ? "#315E9C" : "var(--site-text)",
                      backgroundColor: isCurrent ? "rgba(49, 94, 156, 0.08)" : "transparent",
                      borderLeft: isCurrent ? "3px solid #315E9C" : "3px solid transparent",
                    }}
                  >
                    {isDone ? <CheckCircle2 size={16} color="#2F7A52" style={{ flexShrink: 0 }} /> : isCurrent ? <PlayCircle size={16} color="#315E9C" style={{ flexShrink: 0 }} /> : <Circle size={16} color="var(--site-faint)" style={{ flexShrink: 0 }} />}
                    <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{lessonTitle}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
