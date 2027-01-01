import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CheckCircle2 } from "lucide-react";
import { hreflangAlternates } from "@/lib/seo-url";
import { isAcademyEnabled } from "@/lib/academy/config";
import { ContactForm } from "@/components/ContactForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "academy.business" });
  return { title: t("title"), description: t("subtitle"), alternates: hreflangAlternates("/academy/empresas", locale === "en" ? "en" : "pt") };
}

export default async function AcademyBusinessPage() {
  if (!(await isAcademyEnabled())) notFound();
  const t = await getTranslations("academy.business");

  return (
    <>
      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "3.5rem", paddingBottom: "3.5rem", color: "white", textAlign: "center" }}>
        <div className="container-xl" style={{ maxWidth: "640px", margin: "0 auto" }}>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, marginBottom: "1rem" }}>{t("title")}</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.0625rem", lineHeight: 1.7 }}>{t("subtitle")}</p>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: "var(--site-surface-alt)" }}>
        <div className="container-xl" style={{ maxWidth: "960px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: "2.5rem" }}>
          <div>
            <h2 style={{ fontWeight: 800, fontSize: "1.375rem", color: "var(--site-text)", marginBottom: "1.25rem" }}>{t("benefitsTitle")}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {(["benefit1", "benefit2", "benefit3", "benefit4"] as const).map((key) => (
                <div key={key} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                  <CheckCircle2 size={20} color="#315E9C" style={{ flexShrink: 0, marginTop: "0.125rem" }} />
                  <p style={{ color: "var(--site-text)", fontSize: "0.9375rem", lineHeight: 1.6 }}>{t(key)}</p>
                </div>
              ))}
            </div>
          </div>
          <div style={{ backgroundColor: "var(--site-card)", borderRadius: "1.25rem", padding: "2rem", border: "1px solid var(--site-border)" }}>
            <h2 style={{ fontWeight: 800, fontSize: "1.125rem", color: "var(--site-text)", marginBottom: "1.25rem" }}>{t("formTitle")}</h2>
            <ContactForm serviceDefault="Festina Academy for Business" />
          </div>
        </div>
      </section>
    </>
  );
}
