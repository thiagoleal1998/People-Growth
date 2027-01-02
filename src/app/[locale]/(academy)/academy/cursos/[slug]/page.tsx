import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ChevronLeft, Clock, GraduationCap, PlayCircle } from "lucide-react";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import { jsonLdString } from "@/lib/json-ld";
import { isAcademyEnabled } from "@/lib/academy/config";
import { getPublicCourseDetail } from "@/lib/academy/queries";
import { pickLocale } from "@/lib/locale-content";
import { aiDisclosureText } from "@/lib/ai-disclosure";
import { StartOrContinueCourseButton } from "@/components/academy/StartOrContinueCourseButton";
import { CourseProgressBar } from "@/components/academy/CourseProgressBar";
import { CertificateDownloadButton } from "@/components/academy/certificate/CertificateDownloadButton";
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
  const aiText = aiDisclosureText(course.ai_usage, localeKey, "course");
  const aiDisclosure = aiText
    ? { title: locale === "en" ? "Declaration on the use of artificial intelligence" : "Declaração sobre o uso de inteligência artificial", text: aiText }
    : null;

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

      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "3rem", paddingBottom: "3rem", color: "white" }}>
        <div className="container-xl" style={{ maxWidth: "820px", margin: "0 auto" }}>
          <Link href="/academy/cursos" style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            <ChevronLeft size={16} /> {t("course.backToCatalog")}
          </Link>
          <div style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#C89A4A", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
            {course.category} · {t(`levels.${course.level}`)}
          </div>
          <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.75rem)", fontWeight: 800, marginBottom: "1rem" }}>{title}</h1>
          {description && <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "1.0625rem", lineHeight: 1.7 }}>{description}</p>}
          {isComingSoon && <p style={{ color: "#C89A4A", fontWeight: 600, marginTop: "1.25rem" }}>{t("course.comingSoonNotice")}</p>}
        </div>
      </section>

      {!isComingSoon && (
        <section className="section-padding" style={{ backgroundColor: "var(--site-bg)", paddingTop: "2.5rem" }}>
          <div className="container-xl" style={{ maxWidth: "1080px", margin: "0 auto" }}>
            <div className="academy-course-layout" style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2.5rem" }}>
              <div style={{ minWidth: 0, display: "grid", gap: "2.5rem" }}>
                {(objectives || audience || prerequisites) && (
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
                  </div>
                )}

                <div>
                  <h2 style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--site-text)", marginBottom: "1.25rem" }}>{t("course.curriculumTitle")}</h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {course.modules.map((mod, mi) => {
                      const modTitle = pickLocale(localeKey, mod.title_pt, mod.title_en) ?? mod.title_pt;
                      const modLessons = mod.lessons.filter((l) => l.status === "published");
                      if (modLessons.length === 0) return null;
                      return (
                        <details
                          key={mod.id}
                          name="academy-curriculum"
                          open={mi === 0}
                          className="academy-curriculum-item"
                          style={{ backgroundColor: "var(--site-card)", borderRadius: "0.875rem", border: "1px solid var(--site-border)", overflow: "hidden" }}
                        >
                          <summary
                            style={{
                              cursor: "pointer",
                              padding: "1rem 1.25rem",
                              fontWeight: 700,
                              fontSize: "0.9375rem",
                              color: "var(--site-text)",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "1rem",
                            }}
                          >
                            <span>
                              {mi + 1}. {modTitle}
                            </span>
                            <span style={{ color: "var(--site-faint)", fontWeight: 600, fontSize: "0.8125rem", whiteSpace: "nowrap" }}>
                              {t("course.lessonsCountLabel", { n: modLessons.length })}
                            </span>
                          </summary>
                          <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid var(--site-border)" }}>
                            {modLessons.map((lesson) => (
                              <Link
                                key={lesson.id}
                                href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug, aula: lesson.slug } }}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.625rem",
                                  padding: "0.75rem 1.25rem",
                                  textDecoration: "none",
                                  color: "var(--site-text)",
                                  fontSize: "0.9375rem",
                                  borderBottom: "1px solid var(--site-border)",
                                }}
                              >
                                <PlayCircle size={16} color="var(--site-faint)" style={{ flexShrink: 0 }} />
                                {pickLocale(localeKey, lesson.title_pt, lesson.title_en) ?? lesson.title_pt}
                              </Link>
                            ))}
                          </div>
                        </details>
                      );
                    })}
                  </div>
                </div>
              </div>

              <aside className="academy-course-sidebar" style={{ minWidth: 0 }}>
                <div style={{ position: "sticky", top: "5.5rem", backgroundColor: "var(--site-card)", borderRadius: "1rem", border: "1px solid var(--site-border)", padding: "1.5rem", display: "grid", gap: "1.25rem" }}>
                  <StartOrContinueCourseButton
                    courseSlug={slug}
                    firstLessonSlug={allLessonSlugs[0]}
                    allLessonSlugs={allLessonSlugs}
                    locale={localeKey}
                    startLabel={t("course.startCourse")}
                    continueLabel={t("course.continueCourse")}
                    fullWidth
                  />
                  <CourseProgressBar courseSlug={slug} allLessonSlugs={allLessonSlugs} label={t("course.progressLabel")} />
                  <CertificateDownloadButton
                    courseId={course.id}
                    courseSlug={slug}
                    allLessonSlugs={allLessonSlugs}
                    locale={localeKey}
                    labels={{
                      downloadButton: t("certificate.downloadButton"),
                      generating: t("certificate.generating"),
                      notEligibleTitle: t("certificate.notEligibleTitle"),
                      reasonNotEnrolled: t("certificate.reasonNotEnrolled"),
                      reasonLessonsIncomplete: t("certificate.reasonLessonsIncomplete"),
                      reasonQuizScoreLow: t("certificate.reasonQuizScoreLow"),
                      errorGeneric: t("certificate.errorGeneric"),
                    }}
                  />
                  <div style={{ display: "grid", gap: "0.75rem", fontSize: "0.875rem", color: "var(--site-muted)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <GraduationCap size={16} color="var(--site-faint)" /> {t(`levels.${course.level}`)}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <PlayCircle size={16} color="var(--site-faint)" /> {t("course.lessonsCountLabel", { n: publishedLessons.length })}
                    </div>
                    {course.estimated_hours != null && (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Clock size={16} color="var(--site-faint)" /> {t("catalog.hoursLabel", { h: course.estimated_hours })}
                      </div>
                    )}
                  </div>
                  {author && (
                    <div style={{ borderTop: "1px solid var(--site-border)", paddingTop: "1.25rem", fontSize: "0.8125rem", color: "var(--site-faint)" }}>
                      <strong style={{ color: "var(--site-text)" }}>{t("course.authorLabel")}:</strong> {author}
                    </div>
                  )}
                  {aiDisclosure && (
                    <div style={{ borderTop: "1px solid var(--site-border)", paddingTop: "1.25rem", fontSize: "0.75rem", color: "var(--site-faint)", lineHeight: 1.6 }}>
                      <div style={{ fontWeight: 700, color: "var(--site-muted)", marginBottom: "0.25rem" }}>{aiDisclosure.title}</div>
                      <p style={{ margin: 0, fontStyle: "italic" }}>{aiDisclosure.text}</p>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </section>
      )}

      <style>{`
        @media (min-width: 960px) {
          .academy-course-layout { grid-template-columns: 1fr 300px !important; }
          .academy-course-sidebar { order: 2; }
        }
        .academy-curriculum-item {
          interpolate-size: allow-keywords;
        }
        .academy-curriculum-item::details-content {
          overflow-y: clip;
          opacity: 0;
          block-size: 0;
          transition: content-visibility 0.25s allow-discrete, opacity 0.25s ease, block-size 0.25s ease;
        }
        .academy-curriculum-item[open]::details-content {
          opacity: 1;
          block-size: auto;
        }
      `}</style>
    </>
  );
}
