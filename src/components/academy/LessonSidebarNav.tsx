"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { CheckCircle2, ChevronDown, Circle, PlayCircle } from "lucide-react";
import { pickLocale } from "@/lib/locale-content";
import { loadCourseProgress } from "@/lib/academy/progress";
import { loadIdentity } from "@/lib/academy/identity";
import type { LessonModuleNav } from "@/lib/academy/queries";

// Navegador de currículo estilo "course player" (Udemy/Hotmart): lista
// todos os módulos/aulas publicadas do curso, marca a aula atual e as já
// concluídas (localStorage) e permite pular direto para qualquer aula.
// Só o módulo da aula atual começa expandido — os demais ficam recolhidos
// (o aluno abre os que quiser) para não virar uma lista longa demais.
export function LessonSidebarNav({
  courseSlug,
  currentLessonSlug,
  modules,
  locale,
  title,
  studentGreetingTemplate,
}: {
  courseSlug: string;
  currentLessonSlug: string;
  modules: LessonModuleNav[];
  locale: "pt" | "en";
  title: string;
  studentGreetingTemplate: string;
}) {
  const [completed, setCompleted] = useState<string[]>([]);
  const [studentName, setStudentName] = useState<string | null>(null);
  const currentModuleId = modules.find((mod) => mod.lessons.some((l) => l.slug === currentLessonSlug))?.id;
  const [openModules, setOpenModules] = useState<Set<string>>(() => new Set(currentModuleId ? [currentModuleId] : []));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setCompleted(loadCourseProgress(courseSlug).completedLessons);
    // Só o primeiro nome na saudação — o nome completo cadastrado no
    // EnrollGate fica longo demais pra essa linha pequena da lateral.
    setStudentName(loadIdentity()?.name.trim().split(/\s+/)[0] ?? null);
  }, [courseSlug]);

  function toggleModule(moduleId: string) {
    setOpenModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  }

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
      <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--site-border)" }}>
        <div style={{ fontWeight: 800, fontSize: "0.9375rem", color: "var(--site-text)" }}>{title}</div>
        {studentName && (
          <div style={{ marginTop: "0.25rem", fontSize: "0.8125rem", color: "var(--site-muted)" }}>
            {studentGreetingTemplate.replace("{name}", studentName)}
          </div>
        )}
      </div>
      <div style={{ overflowY: "auto" }}>
        {modules.map((mod, mi) => {
          const modTitle = pickLocale(locale, mod.title_pt, mod.title_en) ?? mod.title_pt;
          const isModuleOpen = openModules.has(mod.id);
          return (
            <div key={mod.id}>
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  padding: "0.75rem 1.25rem 0.375rem",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "var(--site-faint)",
                  textTransform: "uppercase",
                  letterSpacing: "0.03em",
                }}
              >
                <span>
                  {mi + 1}. {modTitle}
                </span>
                <ChevronDown size={14} style={{ flexShrink: 0, transform: isModuleOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }} />
              </button>
              {isModuleOpen &&
                mod.lessons.map((lesson) => {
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
