import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { createClient } from "@/lib/supabase/server";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import { jsonLdString } from "@/lib/json-ld";
import { FESTINA_TOOLS, getFestinaTool } from "@/lib/festina-tools/registry";

export const revalidate = 300;

async function isFestinaToolsEnabled(): Promise<boolean> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("site_config").select("value").eq("key", "festina_tools_enabled").maybeSingle();
  return data?.value !== "false";
}

export function generateStaticParams() {
  return FESTINA_TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const tool = getFestinaTool(slug);
  if (!tool) return { title: "Ferramenta não encontrada" };
  const t = await getTranslations({ locale, namespace: "festinaTools" });
  return {
    title: `${t(`tools.${tool.i18nKey}.name`)} — Festina Tools`,
    description: t(`tools.${tool.i18nKey}.description`),
    alternates: hreflangAlternates("/festina-tools/[slug]", locale === "en" ? "en" : "pt", { slug }),
  };
}

export default async function FestinaToolPage({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const tool = getFestinaTool(slug);
  if (!tool) notFound();
  if (!(await isFestinaToolsEnabled())) notFound();

  const t = await getTranslations("festinaTools");
  const localeKey = locale === "en" ? "en" : "pt";
  const name = t(`tools.${tool.i18nKey}.name`);
  const description = t(`tools.${tool.i18nKey}.description`);
  const toolUrl = localizedUrl("/festina-tools/[slug]", localeKey, { slug });

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    description,
    url: toolUrl,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "en" ? "Home" : "Início", item: localizedUrl("/", localeKey) },
      { "@type": "ListItem", position: 2, name: "Festina Tools", item: localizedUrl("/festina-tools", localeKey) },
      { "@type": "ListItem", position: 3, name, item: toolUrl },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faqKeys.map((key) => ({
      "@type": "Question",
      name: t(`tools.${tool.i18nKey}.faq.${key}.q`),
      acceptedAnswer: { "@type": "Answer", text: t(`tools.${tool.i18nKey}.faq.${key}.a`) },
    })),
  };

  const Tool = tool.Component;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqSchema) }} />

      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "4rem", paddingBottom: "3rem", color: "white" }}>
        <div className="container-xl" style={{ maxWidth: "900px" }}>
          <Link href="/festina-tools" style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", marginBottom: "1.25rem", textDecoration: "none" }}>
            <ArrowLeft size={16} /> Festina Tools
          </Link>
          <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, marginBottom: "0.75rem" }}>{name}</h1>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "1.0625rem", lineHeight: 1.6, maxWidth: "640px" }}>{description}</p>
        </div>
      </section>

      <div className="container-xl" style={{ paddingTop: "1.5rem", maxWidth: "1100px" }}>
        <AdBanner slotKey="festina-tools-top" />
      </div>

      <section className="section-padding" style={{ backgroundColor: "var(--site-surface-alt)" }}>
        <div className="container-xl" style={{ maxWidth: "1100px" }}>
          <Tool />
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: "var(--site-bg)" }}>
        <div className="container-xl" style={{ maxWidth: "720px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "1.375rem", fontWeight: 800, color: "var(--site-text)", marginBottom: "1.5rem", textAlign: "center" }}>
            {t("faqTitle")}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {tool.faqKeys.map((key) => (
              <details key={key} style={{ backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "0.75rem", padding: "1rem 1.25rem" }}>
                <summary style={{ fontWeight: 700, color: "var(--site-text)", cursor: "pointer", fontSize: "0.9375rem" }}>
                  {t(`tools.${tool.i18nKey}.faq.${key}.q`)}
                </summary>
                <p style={{ color: "var(--site-muted)", fontSize: "0.875rem", marginTop: "0.625rem", lineHeight: 1.6 }}>
                  {t(`tools.${tool.i18nKey}.faq.${key}.a`)}
                </p>
              </details>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: "2rem", paddingTop: "2rem", borderTop: "1px solid var(--site-border)" }}>
            <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", marginBottom: "1rem" }}>{t("partnersCta.description")}</p>
            <Link
              href={{ pathname: "/contato", query: { assunto: "Festina Tools Partners" } }}
              className="hover-cta"
              style={{ display: "inline-flex", backgroundColor: "#315E9C", color: "white", padding: "0.75rem 1.5rem", borderRadius: "0.75rem", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none" }}
            >
              {t("partnersCta.button")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
