"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { loadCourseProgress } from "@/lib/academy/progress";
import { trackAcademyEvent } from "@/lib/academy/track";

export function StartOrContinueCourseButton({
  courseSlug,
  firstLessonSlug,
  allLessonSlugs,
  locale,
  startLabel,
  continueLabel,
  fullWidth = false,
}: {
  courseSlug: string;
  firstLessonSlug: string;
  allLessonSlugs: string[];
  locale: "pt" | "en";
  startLabel: string;
  continueLabel: string;
  fullWidth?: boolean;
}) {
  const [targetSlug, setTargetSlug] = useState(firstLessonSlug);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const progress = loadCourseProgress(courseSlug);
    const nextIncomplete = allLessonSlugs.find((slug) => !progress.completedLessons.includes(slug));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setTargetSlug(nextIncomplete ?? firstLessonSlug);
    setStarted(progress.completedLessons.length > 0);
  }, [courseSlug, firstLessonSlug, allLessonSlugs]);

  return (
    <Link
      href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug: courseSlug, aula: targetSlug } }}
      onClick={() => trackAcademyEvent(courseSlug, "course_start", locale)}
      className="hover-cta"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.5rem",
        backgroundColor: "#315E9C",
        color: "white",
        padding: "0.875rem 1.75rem",
        borderRadius: "0.75rem",
        fontWeight: 700,
        textDecoration: "none",
        width: fullWidth ? "100%" : undefined,
        boxSizing: "border-box",
      }}
    >
      {started ? continueLabel : startLabel} <ArrowRight size={18} />
    </Link>
  );
}
