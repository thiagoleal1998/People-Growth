import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { WhatsAppContactCta } from "@/components/WhatsAppContactCta";
import { createClient } from "@/lib/supabase/server";
import { pickLocale } from "@/lib/locale-content";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import { jsonLdString } from "@/lib/json-ld";
import type { Service } from "@/types/database.types";

export const revalidate = 300;

async function getService(slug: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("services").select("*").eq("slug", slug).eq("status", "active").single();
  return data as Service | null;
}

async function getWhatsappNumber() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("site_config").select("value").eq("key", "whatsapp").maybeSingle();
  return (data?.value as string | null) || null;
}

function linesToList(text: string | null): string[] {
  return (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const service = await getService(slug);
  if (!service) return { title: "Serviço não encontrado" };
  return {
    title: pickLocale(locale, service.title_pt, service.title_en),
    description: pickLocale(locale, service.description_pt, service.description_en),
    alternates: hreflangAlternates("/servicos/[slug]", locale === "en" ? "en" : "pt", { slug }),
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const service = await getService(slug);

  if (!service) notFound();

  const t = await getTranslations("services");
  const tNav = await getTranslations("nav");
  const tContact = await getTranslations("contact");
  const whatsapp = await getWhatsappNumber();
  const color = "#315E9C";
  const benefits = service.benefits ?? [];
  const methodology = linesToList(pickLocale(locale, service.methodology_pt, service.methodology_en));
  const results = linesToList(pickLocale(locale, service.results_pt, service.results_en));

  const localeKey = locale === "en" ? "en" : "pt";
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "en" ? "Home" : "Início", item: localizedUrl("/", localeKey) },
      { "@type": "ListItem", position: 2, name: tNav("services"), item: localizedUrl("/servicos", localeKey) },
      {
        "@type": "ListItem",
        position: 3,
        name: pickLocale(locale, service.title_pt, service.title_en),
        item: localizedUrl("/servicos/[slug]", localeKey, { slug: service.slug }),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbSchema) }}
      />
      {/* Hero */}
      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "6rem", paddingBottom: "5rem", color: "white" }}>
        <div className="container-xl" style={{ maxWidth: "800px" }}>
          <Link href="/servicos" style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            <ArrowLeft size={16} /> {tNav("services")}
          </Link>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, lineHeight: 1.1, marginBottom: "1rem" }}>
            {pickLocale(locale, service.title_pt, service.title_en)}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.125rem", lineHeight: 1.7 }}>
            {pickLocale(locale, service.description_pt, service.description_en)}
          </p>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: "var(--site-bg)" }}>
        <div className="container-xl servico-detail-grid" style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "4rem", alignItems: "start" }}>
          <div>
            {/* Methodology */}
            {methodology.length > 0 && (
              <>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--site-text)", marginBottom: "1.5rem" }}>{t("methodology")}</h2>
                <ol style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.875rem", marginBottom: "3rem" }}>
                  {methodology.map((item, i) => (
                    <li key={item} style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                      <span style={{ width: "2rem", height: "2rem", borderRadius: "50%", backgroundColor: `${color}15`, color, fontWeight: 800, fontSize: "0.875rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {i + 1}
                      </span>
                      <span style={{ color: "var(--site-text-secondary)", fontSize: "0.9375rem", lineHeight: 1.6, paddingTop: "0.25rem" }}>{item}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {/* Benefits */}
            {benefits.length > 0 && (
              <>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--site-text)", marginBottom: "1.5rem" }}>{t("benefits")}</h2>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "3rem" }}>
                  {benefits.map((b) => (
                    <li key={b} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                      <CheckCircle2 size={20} color={color} style={{ flexShrink: 0, marginTop: "1px" }} />
                      <span style={{ color: "var(--site-text-secondary)", fontSize: "0.9375rem", lineHeight: 1.6 }}>{b}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {/* Results */}
            {results.length > 0 && (
              <>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--site-text)", marginBottom: "1.5rem" }}>{t("typicalResults")}</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: "1rem" }}>
                  {results.map((r) => (
                    <div key={r} style={{ backgroundColor: "var(--site-surface-alt)", borderRadius: "0.75rem", padding: "1.25rem", border: `1px solid ${color}25` }}>
                      <p style={{ color: "var(--site-text)", fontWeight: 600, fontSize: "0.9rem", lineHeight: 1.5 }}>✓ {r}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Contact form */}
          <div style={{ position: "sticky", top: "5rem" }}>
            <div style={{ backgroundColor: "var(--site-surface-alt)", borderRadius: "1.25rem", padding: "2rem" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--site-text)", marginBottom: "0.5rem" }}>
                {t("cta")}
              </h3>
              <p style={{ color: "var(--site-muted)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
                {t("formHint")}
              </p>
              <WhatsAppContactCta
                whatsappNumber={whatsapp}
                prefillText={`${tContact("whatsappPrefill")} (${pickLocale(locale, service.title_pt, service.title_en)})`}
                ctaLabel={tContact("whatsappCta")}
                hintLabel={tContact("whatsappHint")}
                buttonLabel={tContact("whatsappButton")}
              />
              <ContactForm serviceDefault={pickLocale(locale, service.title_pt, service.title_en)} />
            </div>
          </div>
        </div>

        <style>{`
          @media (max-width: 900px) {
            .servico-detail-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </section>
    </>
  );
}
