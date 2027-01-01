"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { loadCourseProgress, markLessonComplete } from "@/lib/academy/progress";
import { syncProgressToServer } from "@/lib/academy/enroll-client";
import { trackAcademyEvent } from "@/lib/academy/track";

export function LessonCompleteButton({
  courseId,
  courseSlug,
  lessonSlug,
  locale,
  label,
  completedLabel,
}: {
  courseId: string;
  courseSlug: string;
  lessonSlug: string;
  locale: "pt" | "en";
  label: string;
  completedLabel: string;
}) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setCompleted(loadCourseProgress(courseSlug).completedLessons.includes(lessonSlug));
  }, [courseSlug, lessonSlug]);

  function handleClick() {
    markLessonComplete(courseSlug, lessonSlug);
    syncProgressToServer(courseId, lessonSlug, "lesson_complete");
    trackAcademyEvent(courseSlug, "lesson_complete", locale);
    setCompleted(true);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={completed}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.5rem",
        backgroundColor: completed ? "transparent" : "#315E9C",
        color: completed ? "#2F7A52" : "white",
        border: completed ? "1px solid #2F7A52" : "none",
        padding: "0.75rem 1.5rem",
        borderRadius: "0.625rem",
        fontWeight: 700,
        cursor: completed ? "default" : "pointer",
      }}
    >
      <CheckCircle2 size={18} />
      {completed ? completedLabel : label}
    </button>
  );
}
