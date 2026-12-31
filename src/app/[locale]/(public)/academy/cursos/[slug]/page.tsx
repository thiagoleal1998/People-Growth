import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import { jsonLdString } from "@/lib/json-ld";
import { isAcademyEnabled } from "@/lib/academy/config";
import { getPublicCourseDetail } from "@/lib/academy/queries";
import { pickLocale } from "@/lib/locale-content";
import { StartOrContinueCourseButton } from "@/components/academy/StartOrContinueCourseButton";
import { TrackCourseView } from "@/components/academy/TrackCourseView";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const course = await getPublicCourseDetail(slug);
  if (!course) return {};
  const title = pickLocale(locale, course.title_pt, course.title_en) ?? course.title_pt;
  const description = pickLocale(locale, course.description_pt, course.description_en) ?? undefined;
  return { title, description, alternates: hreflangAlternates("/academy/cursos/[slug]", locale === "en" ? "en" : "pt", { slug }) };
}

export default async function AcademyCoursePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!(await isAcademyEnabled())) notFound();

  const course = await getPublicCourseDetail(slug);
  if (!course) notFound();

  const t = await getTranslations("academy");
  const localeKey = locale === "en" ? "en" : "pt";
  const title = pickLocale(localeKey, course.title_pt, course.title_en) ?? course.title_pt;
  const description = pickLocale(localeKey, course.description_pt, course.description_en);
  const objectives = pickLocale(localeKey, course.objectives_pt, course.objectives_en);
  const audience = pickLocale(localeKey, course.audience_pt, course.audience_en);
  const prerequisites = pickLocale(localeKey, course.prerequisites_pt, course.prerequisites_en);
  const author = pickLocale(localeKey, course.author_pt, course.author_en);

  const publishedLessons = course.modules.flatMap((m) => m.lessons.filter((l) => l.status === "published"));
  const allLessonSlugs = publishedLessons.map((l) => l.slug);
  const isComingSoon = course.status === "coming_soon" || publishedLessons.length === 0;

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: title,
    description: description ?? undefined,
    provider: { "@type": "Organization", name: "Grupo Festina", sameAs: "https://grupofestina.com.br" },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "en" ? "Home" : "Início", item: localizedUrl("/", localeKey) },
      { "@type": "ListItem", position: 2, name: t("title"), item: localizedUrl("/academy", localeKey) },
      { "@type": "ListItem", position: 3, name: title, item: localizedUrl("/academy/cursos/[slug]", localeKey, { slug }) },
    ],
  };

  return (
    <>
      <TrackCourseView courseSlug={slug} locale={localeKey} eventType="course_view" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(courseSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbSchema) }} />

      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "6rem", paddingBottom: "4rem", color: "white" }}>
        <div className="container-xl" style={{ maxWidth: "760px", margin: "0 auto" }}>
          <Link href="/academy/cursos" style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            <ChevronLeft size={16} /> {t("course.backToCatalog")}
          </Link>
          <div style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#C89A4A", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
            {course.category} · {t(`levels.${course.level}`)}
          </div>
          <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.75rem)", fontWeight: 800, marginBottom: "1rem" }}>{title}</h1>
          {description && <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "1.0625rem", lineHeight: 1.7, marginBottom: "2rem" }}>{description}</p>}

          {isComingSoon ? (
            <p style={{ color: "#C89A4A", fontWeight: 600 }}>{t("course.comingSoonNotice")}</p>
          ) : (
            <StartOrContinueCourseButton
              courseSlug={slug}
              firstLessonSlug={allLessonSlugs[0]}
              allLessonSlugs={allLessonSlugs}
              locale={localeKey}
              startLabel={t("course.startCourse")}
              continueLabel={t("course.continueCourse")}
            />
          )}
        </div>
      </section>

      {!isComingSoon && (
        <section className="section-padding" style={{ backgroundColor: "var(--site-bg)" }}>
          <div className="container-xl" style={{ maxWidth: "760px", margin: "0 auto", display: "grid", gap: "2.5rem" }}>
            {(objectives || audience || prerequisites || author || course.estimated_hours != null) && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "1.5rem" }}>
                {objectives && (
                  <div>
                    <h2 style={{ fontWeight: 800, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{t("course.objectivesTitle")}</h2>
                    <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{objectives}</p>
                  </div>
                )}
                {audience && (
                  <div>
                    <h2 style={{ fontWeight: 800, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{t("course.audienceTitle")}</h2>
                    <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{audience}</p>
                  </div>
                )}
                {prerequisites && (
                  <div>
                    <h2 style={{ fontWeight: 800, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{t("course.prerequisitesTitle")}</h2>
                    <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{prerequisites}</p>
                  </div>
                )}
                <div>
                  {author && (
                    <p style={{ fontSize: "0.875rem", color: "var(--site-faint)", marginBottom: "0.25rem" }}>
                      <strong style={{ color: "var(--site-text)" }}>{t("course.authorLabel")}:</strong> {author}
                    </p>
                  )}
                  {course.estimated_hours != null && (
                    <p style={{ fontSize: "0.875rem", color: "var(--site-faint)", marginBottom: "0.25rem" }}>{t("catalog.hoursLabel", { h: course.estimated_hours })}</p>
                  )}
                  <p style={{ fontSize: "0.875rem", color: "var(--site-faint)" }}>{t("course.lessonsCountLabel", { n: publishedLessons.length })}</p>
                </div>
              </div>
            )}

            <div>
              <h2 style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--site-text)", marginBottom: "1.25rem" }}>{t("course.curriculumTitle")}</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {course.modules.map((mod, mi) => {
                  const modTitle = pickLocale(localeKey, mod.title_pt, mod.title_en) ?? mod.title_pt;
                  const modLessons = mod.lessons.filter((l) => l.status === "published");
                  if (modLessons.length === 0) return null;
                  return (
                    <div key={mod.id}>
                      <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--site-text)", marginBottom: "0.75rem" }}>
                        {mi + 1}. {modTitle}
                      </h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        {modLessons.map((lesson) => (
                          <Link
                            key={lesson.id}
                            href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug, aula: lesson.slug } }}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.625rem",
                              padding: "0.75rem 1rem",
                              borderRadius: "0.625rem",
                              border: "1px solid var(--site-border)",
                              backgroundColor: "var(--site-card)",
                              textDecoration: "none",
                              color: "var(--site-text)",
                              fontSize: "0.9375rem",
                            }}
                          >
                            <CheckCircle2 size={16} color="var(--site-faint)" />
                            {pickLocale(localeKey, lesson.title_pt, lesson.title_en) ?? lesson.title_pt}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
