"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { pickLocale } from "@/lib/locale-content";
import { listTrackedCourseSlugs, loadCourseProgress } from "@/lib/academy/progress";
import type { AcademyCourse } from "@/types/database.types";

type TrackedCourse = { course: AcademyCourse; completedCount: number };

export function MeusCursosClient() {
  const t = useTranslations("academy");
  const locale = useLocale() === "en" ? "en" : "pt";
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
        const courses = (d.courses ?? []) as AcademyCourse[];
        const result: TrackedCourse[] = slugs
          .map((slug) => {
            const course = courses.find((c) => c.slug === slug);
            if (!course) return null;
            const progress = loadCourseProgress(slug);
            return { course, completedCount: progress.completedLessons.length };
          })
          .filter((x): x is TrackedCourse => x !== null && x.completedCount > 0);
        setTracked(result);
      })
      .catch(() => setTracked([]));
  }, []);

  return (
    <section style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
      <div className="container-xl" style={{ maxWidth: "760px", margin: "0 auto" }}>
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
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {tracked.map(({ course, completedCount }) => (
              <div key={course.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", backgroundColor: "var(--site-card)", borderRadius: "1rem", padding: "1.5rem", border: "1px solid var(--site-border)", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.25rem" }}>
                    {pickLocale(locale, course.title_pt, course.title_en)}
                  </h3>
                  <p style={{ color: "var(--site-faint)", fontSize: "0.875rem" }}>{t("myCourses.lessonsCompletedLabel", { n: completedCount })}</p>
                </div>
                <Link
                  href={{ pathname: "/academy/cursos/[slug]", params: { slug: course.slug } }}
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.625rem 1.25rem", borderRadius: "0.625rem", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none" }}
                >
                  {t("myCourses.continueButton")} <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
