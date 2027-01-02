import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import { jsonLdString } from "@/lib/json-ld";
import { renderMarkdownLite } from "@/lib/markdown-lite";
import { isAcademyEnabled } from "@/lib/academy/config";
import { getPublicLesson, getPublicCourseDetail } from "@/lib/academy/queries";
import { pickLocale } from "@/lib/locale-content";
import { LessonVideoPlayer } from "@/components/academy/LessonVideoPlayer";
import { LessonContentSections } from "@/components/academy/LessonContentSections";
import { LessonSidebarNav } from "@/components/academy/LessonSidebarNav";
import { LessonTabs } from "@/components/academy/LessonTabs";
import { QuizBlock } from "@/components/academy/QuizBlock";
import { LessonCompleteButton } from "@/components/academy/LessonCompleteButton";
import { EnrollGate } from "@/components/academy/EnrollGate";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string; aula: string }> }): Promise<Metadata> {
  const { locale, slug, aula } = await params;
  const data = await getPublicLesson(slug, aula);
  if (!data) return {};
  const title = pickLocale(locale, data.lesson.title_pt, data.lesson.title_en) ?? data.lesson.title_pt;
  return { title, alternates: hreflangAlternates("/academy/cursos/[slug]/aulas/[aula]", locale === "en" ? "en" : "pt", { slug, aula }) };
}

export default async function AcademyLessonPage({ params }: { params: Promise<{ locale: string; slug: string; aula: string }> }) {
  const { locale, slug, aula } = await params;
  if (!(await isAcademyEnabled())) notFound();

  const data = await getPublicLesson(slug, aula);
  if (!data) {
    // Aula inexistente/despublicada, ou o curso inteiro ainda não está
    // publicamente visível (draft/RLS) — nunca deixa cair num 404 seco,
    // que é beco sem saída pra quem chegou por um link salvo/
    // compartilhado: manda pra visão geral do curso quando ele existe e
    // está público, senão pro catálogo.
    const course = await getPublicCourseDetail(slug);
    const localeKeyForRedirect = locale === "en" ? "en" : "pt";
    if (course) redirect({ href: { pathname: "/academy/cursos/[slug]", params: { slug } }, locale: localeKeyForRedirect });
    redirect({ href: { pathname: "/academy/cursos" }, locale: localeKeyForRedirect });
  }

  const t = await getTranslations("academy");
  const localeKey = locale === "en" ? "en" : "pt";
  // next-intl's `redirect()` is typed to return `never`, but TypeScript's
  // unreachable-code narrowing doesn't follow it through the generic/
  // conditional call signature above the way it does for next/navigation's
  // own `notFound()` — the asserted `!` below is safe: both branches in
  // the block above always redirect.
  const { course, lesson, quizQuestions, prevLesson, nextLesson, courseModules } = data!;
  const courseTitle = pickLocale(localeKey, course.title_pt, course.title_en) ?? course.title_pt;
  const lessonTitle = pickLocale(localeKey, lesson.title_pt, lesson.title_en) ?? lesson.title_pt;
  const content = pickLocale(localeKey, lesson.content_pt, lesson.content_en);
  const transcript = pickLocale(localeKey, lesson.transcript_pt, lesson.transcript_en);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "en" ? "Home" : "Início", item: localizedUrl("/", localeKey) },
      { "@type": "ListItem", position: 2, name: t("title"), item: localizedUrl("/academy", localeKey) },
      { "@type": "ListItem", position: 3, name: courseTitle, item: localizedUrl("/academy/cursos/[slug]", localeKey, { slug }) },
      { "@type": "ListItem", position: 4, name: lessonTitle, item: localizedUrl("/academy/cursos/[slug]/aulas/[aula]", localeKey, { slug, aula }) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbSchema) }} />

      <div className="container-xl" style={{ paddingTop: "1.5rem", paddingBottom: "0.75rem" }}>
        <Link href={{ pathname: "/academy/cursos/[slug]", params: { slug } }} style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "var(--site-muted)", textDecoration: "none", fontSize: "0.875rem" }}>
          <ChevronLeft size={16} /> {t("lesson.backToCourse")}
        </Link>
      </div>

      <EnrollGate
        courseId={course.id}
        courseSlug={slug}
        labels={{
          title: t("lesson.enrollTitle"),
          subtitle: t("lesson.enrollSubtitle"),
          nameLabel: t("lesson.enrollNameLabel"),
          namePlaceholder: t("lesson.enrollNamePlaceholder"),
          emailLabel: t("lesson.enrollEmailLabel"),
          emailPlaceholder: t("lesson.enrollEmailPlaceholder"),
          submit: t("lesson.enrollSubmit"),
          sending: t("lesson.enrollSending"),
          error: t("lesson.enrollError"),
          privacyNote: t("lesson.enrollPrivacyNote"),
          loading: t("lesson.enrollLoading"),
        }}
        contentSlot={
      <div className="container-xl academy-lesson-layout" style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem", paddingBottom: "4rem" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#315E9C", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>{courseTitle}</div>
          <h1 style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.25rem)", fontWeight: 800, color: "var(--site-text)", marginBottom: "1.5rem" }}>{lessonTitle}</h1>

          <LessonTabs
            contentLabel={t("lesson.tabContent")}
            quizLabel={t("lesson.tabQuiz")}
            contentSlot={
              <>
                <LessonVideoPlayer
                  videoUrl={lesson.video_url}
                  posterUrl={lesson.video_poster_url}
                  vttUrl={lesson.video_vtt_url}
                  transcript={transcript}
                  title={lessonTitle}
                  locale={localeKey}
                  transcriptLabel={t("lesson.transcript")}
                  noVideoLabel={t("lesson.noVideo")}
                />

                {content && (
                  <div style={{ marginTop: "2rem" }}>
                    <LessonContentSections html={renderMarkdownLite(content, { anchorHeadings: true })} />
                  </div>
                )}

                {lesson.materials.length > 0 && (
                  <div style={{ marginTop: "2rem" }}>
                    <h2 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.75rem" }}>{t("lesson.materialsTitle")}</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {lesson.materials.map((mat, i) => (
                        <a
                          key={i}
                          href={mat.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#315E9C", textDecoration: "none", fontSize: "0.9375rem", fontWeight: 600 }}
                        >
                          <FileText size={16} /> {pickLocale(localeKey, mat.label_pt, mat.label_en) ?? mat.label_pt}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            }
            quizSlot={
              quizQuestions.length > 0 ? (
                <QuizBlock
                  lessonId={lesson.id}
                  courseId={course.id}
                  courseSlug={slug}
                  lessonSlug={aula}
                  locale={localeKey}
                  questions={quizQuestions}
                  labels={{
                    title: t("lesson.quizTitle"),
                    submit: t("lesson.quizSubmit"),
                    sending: t("lesson.quizSending"),
                    retry: t("lesson.quizRetry"),
                    scorePrefix: t("lesson.quizScorePrefix"),
                    selectAllWarning: t("lesson.quizSelectAllWarning"),
                  }}
                />
              ) : null
            }
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--site-border)", flexWrap: "wrap", gap: "1rem" }}>
            <LessonCompleteButton courseId={course.id} courseSlug={slug} lessonSlug={aula} locale={localeKey} label={t("lesson.markComplete")} completedLabel={t("lesson.completed")} />
            <div style={{ display: "flex", gap: "1rem" }}>
              {prevLesson && (
                <Link href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug, aula: prevLesson.slug } }} style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "var(--site-text)", textDecoration: "none", fontSize: "0.875rem", fontWeight: 600 }}>
                  <ChevronLeft size={16} /> {t("lesson.prevLesson")}
                </Link>
              )}
              {nextLesson && (
                <Link href={{ pathname: "/academy/cursos/[slug]/aulas/[aula]", params: { slug, aula: nextLesson.slug } }} style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "var(--site-text)", textDecoration: "none", fontSize: "0.875rem", fontWeight: 600 }}>
                  {t("lesson.nextLesson")} <ChevronRight size={16} />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="academy-lesson-sidebar" style={{ minWidth: 0 }}>
          <LessonSidebarNav courseSlug={slug} currentLessonSlug={aula} modules={courseModules} locale={localeKey} title={courseTitle} />
        </div>
      </div>
        }
      />

      <style>{`
        @media (min-width: 960px) {
          .academy-lesson-layout { grid-template-columns: 1fr 320px !important; }
          .academy-lesson-sidebar { order: 2; }
        }
      `}</style>
    </>
  );
}
