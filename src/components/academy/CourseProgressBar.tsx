"use client";

import { useEffect, useState } from "react";
import { loadCourseProgress } from "@/lib/academy/progress";

// Barra de progresso (% de aulas concluídas) na página de overview do
// curso — lida do mesmo localStorage que StartOrContinueCourseButton/
// LessonSidebarNav, sem fetch próprio.
export function CourseProgressBar({
  courseSlug,
  allLessonSlugs,
  label,
}: {
  courseSlug: string;
  allLessonSlugs: string[];
  label: string;
}) {
  const [doneCount, setDoneCount] = useState(0);

  useEffect(() => {
    const progress = loadCourseProgress(courseSlug);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setDoneCount(allLessonSlugs.filter((slug) => progress.completedLessons.includes(slug)).length);
  }, [courseSlug, allLessonSlugs]);

  if (allLessonSlugs.length === 0 || doneCount === 0) return null;

  const pct = Math.round((doneCount / allLessonSlugs.length) * 100);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8125rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "0.375rem" }}>
        <span>{label.replace("{pct}", String(pct))}</span>
      </div>
      <div style={{ height: "0.5rem", borderRadius: "999px", backgroundColor: "var(--site-border)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", backgroundColor: "#315E9C", borderRadius: "999px", transition: "width 0.3s ease" }} />
      </div>
    </div>
  );
}
