"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { CourseCard } from "@/components/academy/CourseCard";
import { listTrackedCourseSlugs, loadCourseProgress } from "@/lib/academy/progress";
import type { AcademyCourse } from "@/types/database.types";

type AcademyCourseWithCount = AcademyCourse & { lesson_count?: number };
type TrackedCourse = { course: AcademyCourseWithCount; completedCount: number; progressPct: number };

export function MeusCursosClient({ locale }: { locale: "pt" | "en" }) {
  const t = useTranslations("academy");
  const [tracked, setTracked] = useState<TrackedCourse[] | null>(null);

  useEffect(() => {
    const slugs = listTrackedCourseSlugs();
    if (slugs.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
      setTracked([]);
      return;
    }
    fetch("/api/academy/courses")
      .then((r) => r.json())
      .then((d) => {
        const courses = (d.courses ?? []) as AcademyCourseWithCount[];
        const result: TrackedCourse[] = slugs
          .map((slug) => {
            const course = courses.find((c) => c.slug === slug);
            if (!course) return null;
            const progress = loadCourseProgress(slug);
            const completedCount = progress.completedLessons.length;
            const total = course.lesson_count ?? 0;
            const progressPct = total > 0 ? Math.min(100, (completedCount / total) * 100) : 0;
            return { course, completedCount, progressPct };
          })
          .filter((x): x is TrackedCourse => x !== null && x.completedCount > 0);
        setTracked(result);
      })
      .catch(() => setTracked([]));
  }, []);

  return (
    <section style={{ paddingTop: "3rem", paddingBottom: "4rem" }}>
      <div className="container-xl">
        <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, color: "var(--site-text)", marginBottom: "0.75rem" }}>{t("myCourses.title")}</h1>
        <p style={{ color: "var(--site-muted)", fontSize: "1.0625rem", lineHeight: 1.7, marginBottom: "2.5rem" }}>{t("myCourses.subtitle")}</p>

        {tracked === null ? null : tracked.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
            <p style={{ color: "var(--site-faint)", marginBottom: "1.5rem" }}>{t("myCourses.noCourses")}</p>
            <Link href="/academy/cursos" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#315E9C", fontWeight: 700, textDecoration: "none" }}>
              {t("myCourses.exploreCatalog")} <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: "1.25rem" }}>
            {tracked.map(({ course, progressPct }, i) => (
              <CourseCard key={course.id} course={course} locale={locale} index={i} progressPct={progressPct} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
