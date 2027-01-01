import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ACADEMY_LOGO_URL } from "@/lib/brand-logos";

export async function AcademyFooter() {
  const t = await getTranslations("academy");
  return (
    <footer style={{ borderTop: "1px solid var(--site-border)", backgroundColor: "var(--site-surface-alt)", padding: "2rem 0" }}>
      <div className="container-xl" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ACADEMY_LOGO_URL} alt="Festina Academy" style={{ height: "1.5rem", width: "auto", opacity: 0.85 }} />
          <span style={{ color: "var(--site-faint)", fontSize: "0.8125rem" }}>
            © {new Date().getFullYear()} Festina Academy — {t("footerTagline")}
          </span>
        </div>
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
          <Link href="/termos-de-uso" style={{ color: "var(--site-muted)", fontSize: "0.8125rem", textDecoration: "none" }}>
            {t("footerTerms")}
          </Link>
          <Link href="/normas-de-seguranca-e-privacidade" style={{ color: "var(--site-muted)", fontSize: "0.8125rem", textDecoration: "none" }}>
            {t("footerPrivacy")}
          </Link>
          <Link href="/" style={{ color: "var(--site-muted)", fontSize: "0.8125rem", textDecoration: "none" }}>
            {t("footerBackToSite")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
