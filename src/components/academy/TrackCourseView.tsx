"use client";

import { useEffect } from "react";
import { trackAcademyEvent, type AcademyEventType } from "@/lib/academy/track";

// Componente invisível só para disparar o evento ao montar — não chama
// setState, então não cai na regra react-hooks/set-state-in-effect.
export function TrackCourseView({ courseSlug, locale, eventType = "course_view" }: { courseSlug: string; locale: "pt" | "en"; eventType?: AcademyEventType }) {
  useEffect(() => {
    trackAcademyEvent(courseSlug, eventType, locale);
  }, [courseSlug, eventType, locale]);
  return null;
}
