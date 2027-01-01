import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { ACADEMY_LOGO_LIGHT_URL } from "@/lib/brand-logos";
import { AcademyMobileMenu } from "./AcademyMobileMenu";

const navLinkStyle: React.CSSProperties = {
  color: "rgba(255,255,255,0.82)",
  fontWeight: 600,
  fontSize: "0.9375rem",
  textDecoration: "none",
};

// Cabeçalho próprio da Festina Academy — ambiente de estudo separado do
// site institucional (estilo Udemy/Hotmart), por isso não reaproveita o
// <Navbar> do site: este header substitui a navegação principal só
// dentro de /academy, ver src/app/[locale]/(academy)/academy/layout.tsx.
export async function AcademyHeader() {
  const t = await getTranslations("academy");
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 40, backgroundColor: "#0d1b2a", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
      <div className="container-xl" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1.5rem", padding: "0.75rem 1.5rem" }}>
        <Link href="/academy" style={{ display: "flex", alignItems: "center", height: "2.25rem" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ACADEMY_LOGO_LIGHT_URL} alt="Festina Academy" style={{ height: "100%", width: "auto", objectFit: "contain" }} />
        </Link>
        <nav className="academy-desktop-nav" style={{ display: "flex", alignItems: "center", gap: "1.75rem" }}>
          <Link href="/academy/cursos" style={navLinkStyle}>
            {t("headerNav.catalog")}
          </Link>
          <Link href="/academy/meus-cursos" style={navLinkStyle}>
            {t("headerNav.myCourses")}
          </Link>
          <Link href="/academy/empresas" style={navLinkStyle}>
            {t("headerNav.business")}
          </Link>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              color: "#0d1b2a",
              backgroundColor: "#C89A4A",
              fontWeight: 700,
              fontSize: "0.8125rem",
              textDecoration: "none",
              padding: "0.5rem 0.9rem",
              borderRadius: "999px",
            }}
          >
            {t("headerNav.backToSite")} <ArrowUpRight size={14} />
          </Link>
        </nav>
        <AcademyMobileMenu
          catalogLabel={t("headerNav.catalog")}
          myCoursesLabel={t("headerNav.myCourses")}
          businessLabel={t("headerNav.business")}
          backToSiteLabel={t("headerNav.backToSite")}
        />
      </div>
      <style>{`
        .academy-mobile-toggle { display: none; }
        @media (max-width: 768px) {
          .academy-desktop-nav { display: none !important; }
          .academy-mobile-toggle { display: block !important; }
        }
      `}</style>
    </header>
  );
}
