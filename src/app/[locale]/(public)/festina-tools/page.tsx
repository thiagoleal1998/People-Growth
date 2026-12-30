import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { createClient } from "@/lib/supabase/server";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import { jsonLdString } from "@/lib/json-ld";
import { FESTINA_TOOLS } from "@/lib/festina-tools/registry";
import { FESTINA_TOOLS_LOGO_URL } from "@/lib/brand-logos";

export const revalidate = 300;

async function isFestinaToolsEnabled(): Promise<boolean> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("site_config").select("value").eq("key", "festina_tools_enabled").maybeSingle();
  return data?.value !== "false";
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "festinaTools" });
  return { title: t("title"), description: t("subtitle"), alternates: hreflangAlternates("/festina-tools", locale === "en" ? "en" : "pt") };
}

export default async function FestinaToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!(await isFestinaToolsEnabled())) notFound();

  const t = await getTranslations("festinaTools");
  const localeKey = locale === "en" ? "en" : "pt";

  const faqEntries = FESTINA_TOOLS.flatMap((tool) =>
    tool.faqKeys.map((key) => [t(`tools.${tool.i18nKey}.faq.${key}.q`), t(`tools.${tool.i18nKey}.faq.${key}.a`)] as const)
  );
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqEntries.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "en" ? "Home" : "Início", item: localizedUrl("/", localeKey) },
      { "@type": "ListItem", position: 2, name: t("title"), item: localizedUrl("/festina-tools", localeKey) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqSchema) }} />

      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "6rem", paddingBottom: "5rem", color: "white", textAlign: "center" }}>
        <div className="container-xl" style={{ maxWidth: "680px", margin: "0 auto" }}>
          <div
            style={{
              width: "4.5rem",
              height: "4.5rem",
              margin: "0 auto 1.25rem",
              backgroundColor: "white",
              borderRadius: "1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0.5rem",
            }}
          >
            <img src={FESTINA_TOOLS_LOGO_URL} alt="Festina Tools" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, marginBottom: "1rem" }}>{t("title")}</h1>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "1.125rem", lineHeight: 1.7 }}>{t("subtitle")}</p>
        </div>
      </section>

      <div className="container-xl" style={{ paddingTop: "1.5rem" }}>
        <AdBanner slotKey="festina-tools-top" />
      </div>

      <section className="section-padding" style={{ backgroundColor: "var(--site-surface-alt)" }}>
        <div className="container-xl">
          {/* Busca/filtro por categoria fica pra quando houver ferramentas
              suficientes pra justificar — com só 3, um grid direto é mais
              simples e igual de usável. */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))", gap: "1.25rem" }}>
            {FESTINA_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.slug}
                  href={{ pathname: "/festina-tools/[slug]", params: { slug: tool.slug } }}
                  className="hover-card"
                  style={{ display: "block", backgroundColor: "var(--site-card)", borderRadius: "1rem", padding: "1.75rem", border: "1px solid var(--site-border)", textDecoration: "none" }}
                >
                  <div style={{ width: "2.75rem", height: "2.75rem", borderRadius: "0.75rem", backgroundColor: "rgba(49, 94, 156,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#315E9C", marginBottom: "1rem" }}>
                    <Icon size={22} />
                  </div>
                  <h2 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{t(`tools.${tool.i18nKey}.name`)}</h2>
                  <p style={{ color: "var(--site-muted)", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "1rem" }}>{t(`tools.${tool.i18nKey}.description`)}</p>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "#315E9C", fontWeight: 700, fontSize: "0.875rem" }}>
                    {t("useNow")} <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container-xl" style={{ paddingTop: "2rem", display: "flex", justifyContent: "center" }}>
        <AdBanner slotKey="festina-tools-sidebar" />
      </div>

      <section className="section-padding" style={{ backgroundColor: "var(--site-bg)" }}>
        <div className="container-xl" style={{ maxWidth: "720px", margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--site-text)", marginBottom: "0.75rem" }}>{t("partnersCta.title")}</h2>
          <p style={{ color: "var(--site-muted)", marginBottom: "1.5rem" }}>{t("partnersCta.description")}</p>
          <Link
            href={{ pathname: "/contato", query: { assunto: "Festina Tools Partners" } }}
            className="hover-cta"
            style={{ display: "inline-flex", backgroundColor: "#315E9C", color: "white", padding: "0.875rem 1.75rem", borderRadius: "0.75rem", fontWeight: 700, fontSize: "0.9375rem", textDecoration: "none" }}
          >
            {t("partnersCta.button")}
          </Link>
        </div>
      </section>
    </>
  );
}
