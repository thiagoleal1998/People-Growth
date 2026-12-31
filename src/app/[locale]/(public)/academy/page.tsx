import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowRight, Search, BookOpen, Repeat, Trophy } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { createClient } from "@/lib/supabase/server";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import { jsonLdString } from "@/lib/json-ld";
import { isAcademyEnabled } from "@/lib/academy/config";
import { ACADEMY_LOGO_URL } from "@/lib/brand-logos";
import { CourseCard } from "@/components/academy/CourseCard";
import type { AcademyCourse } from "@/types/database.types";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "academy" });
  return { title: t("title"), description: t("subtitle"), alternates: hreflangAlternates("/academy", locale === "en" ? "en" : "pt") };
}

const HOW_IT_WORKS_ICONS = [Search, BookOpen, Repeat, Trophy];

export default async function AcademyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!(await isAcademyEnabled())) notFound();

  const t = await getTranslations("academy");
  const localeKey = locale === "en" ? "en" : "pt";

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from("academy_courses")
    .select("id, slug, title_pt, title_en, subtitle_pt, subtitle_en, category, level, estimated_hours, cover_image, status, order")
    .order("order");
  const courses = (data ?? []) as AcademyCourse[];

  const faqKeys = ["free", "duration", "certificate", "access"] as const;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqKeys.map((key) => ({
      "@type": "Question",
      name: t(`faq.${key}.q`),
      acceptedAnswer: { "@type": "Answer", text: t(`faq.${key}.a`) },
    })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "en" ? "Home" : "Início", item: localizedUrl("/", localeKey) },
      { "@type": "ListItem", position: 2, name: t("title"), item: localizedUrl("/academy", localeKey) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqSchema) }} />

      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "6rem", paddingBottom: "5rem", color: "white", textAlign: "center" }}>
        <div className="container-xl" style={{ maxWidth: "720px", margin: "0 auto" }}>
          <div
            style={{
              height: "3.5rem",
              margin: "0 auto 1.5rem",
              backgroundColor: "white",
              borderRadius: "1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0.625rem 1.25rem",
              width: "fit-content",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ACADEMY_LOGO_URL} alt="Festina Academy" style={{ height: "100%", width: "auto", objectFit: "contain" }} />
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, marginBottom: "0.75rem" }}>{t("title")}</h1>
          <p style={{ color: "#C89A4A", fontWeight: 700, fontSize: "1.0625rem", marginBottom: "1rem" }}>{t("slogan")}</p>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "1.125rem", lineHeight: 1.7, marginBottom: "2rem" }}>{t("subtitle")}</p>
          <Link
            href="/academy/cursos"
            className="hover-cta"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.875rem 1.75rem", borderRadius: "0.75rem", fontWeight: 700, textDecoration: "none" }}
          >
            {t("exploreCta")} <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <div className="container-xl" style={{ paddingTop: "1.5rem" }}>
        <AdBanner slotKey="academy-top" />
      </div>

      <section className="section-padding" style={{ backgroundColor: "var(--site-surface-alt)" }}>
        <div className="container-xl">
          <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 1.875rem)", fontWeight: 800, color: "var(--site-text)", marginBottom: "2rem", textAlign: "center" }}>
            {t("catalogTitle")}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: "1.25rem" }}>
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} locale={localeKey} />
            ))}
          </div>
        </div>
      </section>

      <div className="container-xl" style={{ paddingTop: "2rem", display: "flex", justifyContent: "center" }}>
        <AdBanner slotKey="academy-sidebar" />
      </div>

      <section className="section-padding" style={{ backgroundColor: "var(--site-bg)" }}>
        <div className="container-xl">
          <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 1.875rem)", fontWeight: 800, color: "var(--site-text)", marginBottom: "2.5rem", textAlign: "center" }}>
            {t("howItWorksTitle")}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: "1.5rem" }}>
            {(["step1", "step2", "step3", "step4"] as const).map((step, i) => {
              const Icon = HOW_IT_WORKS_ICONS[i];
              return (
                <div key={step} style={{ textAlign: "center" }}>
                  <div style={{ width: "3rem", height: "3rem", borderRadius: "50%", backgroundColor: "rgba(49, 94, 156,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#315E9C", margin: "0 auto 1rem" }}>
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{t(`howItWorks.${step}Title`)}</h3>
                  <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", lineHeight: 1.65 }}>{t(`howItWorks.${step}Desc`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: "var(--site-surface-alt)" }}>
        <div className="container-xl">
          <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 1.875rem)", fontWeight: 800, color: "var(--site-text)", marginBottom: "2.5rem", textAlign: "center" }}>
            {t("benefitsTitle")}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "1.5rem" }}>
            {(["benefit1", "benefit2", "benefit3", "benefit4"] as const).map((b) => (
              <div key={b} style={{ backgroundColor: "var(--site-card)", borderRadius: "1rem", padding: "1.5rem", border: "1px solid var(--site-border)" }}>
                <h3 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{t(`benefits.${b}Title`)}</h3>
                <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", lineHeight: 1.65 }}>{t(`benefits.${b}Desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", color: "white", textAlign: "center" }}>
        <div className="container-xl" style={{ maxWidth: "640px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, marginBottom: "1rem" }}>{t("businessCta.title")}</h2>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.0625rem", lineHeight: 1.7, marginBottom: "2rem" }}>{t("businessCta.description")}</p>
          <Link
            href="/academy/empresas"
            className="hover-cta"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.875rem 1.75rem", borderRadius: "0.75rem", fontWeight: 700, boxShadow: "0 4px 24px -4px rgba(49, 94, 156,0.5)", textDecoration: "none" }}
          >
            {t("businessCta.button")} <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: "var(--site-bg)" }}>
        <div className="container-xl" style={{ maxWidth: "760px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 1.875rem)", fontWeight: 800, color: "var(--site-text)", marginBottom: "2rem", textAlign: "center" }}>
            {t("faqTitle")}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {faqKeys.map((key) => (
              <details key={key} style={{ backgroundColor: "var(--site-card)", borderRadius: "0.875rem", border: "1px solid var(--site-border)", padding: "1.25rem 1.5rem" }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--site-text)" }}>{t(`faq.${key}.q`)}</summary>
                <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", lineHeight: 1.7, marginTop: "0.75rem" }}>{t(`faq.${key}.a`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
