import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import NextLink from "next/link";
import { Linkedin, Mail, Instagram, Youtube } from "lucide-react";
import { ErrorReportButton } from "@/components/ErrorReportButton";
import { FooterSection } from "@/components/layout/FooterSection";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { XIcon } from "@/components/icons/XIcon";
import { TikTokIcon } from "@/components/icons/TikTokIcon";
import { WhatsAppChannelFooterBox } from "@/components/WhatsAppChannelCTA";

type FooterProps = {
  logoUrl?: string | null;
  contactEmail?: string;
  linkedin?: string;
  instagram?: string;
  whatsapp?: string;
  youtube?: string;
  tiktok?: string;
  x?: string;
  mediaEnabled?: boolean;
  sportsEnabled?: boolean;
  portfolioEnabled?: boolean;
  coursesEnabled?: boolean;
  institucionalEnabled?: boolean;
  festinaToolsEnabled?: boolean;
  aiLabEnabled?: boolean;
  academyEnabled?: boolean;
};

export function Footer({ logoUrl, contactEmail, linkedin, instagram, whatsapp, youtube, tiktok, x, mediaEnabled = true, sportsEnabled = true, portfolioEnabled = true, coursesEnabled = true, institucionalEnabled = true, festinaToolsEnabled = true, aiLabEnabled = true, academyEnabled = true }: FooterProps) {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        backgroundColor: "#0d1b2a",
        color: "rgba(255,255,255,0.7)",
        paddingTop: "4rem",
        paddingBottom: "2rem",
      }}
    >
      <div className="container-xl">
        <WhatsAppChannelFooterBox />
        <div
          className="ft-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))",
            gap: "2.5rem",
            paddingBottom: "3rem",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <style>{`
            .ft-toggle {
              display: none;
            }
            .ft-body {
              display: block;
            }
            @media (max-width: 640px) {
              .ft-grid {
                grid-template-columns: 1fr 1fr !important;
                gap: 0 1.25rem !important;
                padding-bottom: 2rem !important;
              }
              .ft-brand {
                grid-column: 1 / -1;
                padding-bottom: 1.5rem;
              }
              .ft-section {
                border-bottom: 1px solid rgba(255,255,255,0.08);
                align-self: start;
              }
              .ft-heading {
                display: none !important;
              }
              .ft-toggle {
                display: flex !important;
                width: 100%;
                align-items: center;
                justify-content: space-between;
                padding: 0.875rem 0;
                background: none;
                border: none;
                color: white;
                font-size: 0.8125rem;
                font-weight: 700;
                letter-spacing: 0.05em;
                text-transform: uppercase;
                text-align: left;
                cursor: pointer;
              }
              .ft-body {
                display: none;
                padding-bottom: 0.875rem;
              }
              .ft-body-open {
                display: block;
              }
            }
          `}</style>
          {/* Brand */}
          <div className="ft-brand">
            {logoUrl ? (
              <>
                <span style={{ display: "block", fontSize: "0.625rem", fontWeight: 700, color: "rgba(255,255,255,0.4)", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                  Grupo
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="Festina" style={{ height: "2.43rem", width: "auto", marginBottom: "0.75rem" }} />
              </>
            ) : (
              <div
                style={{
                  fontWeight: 800,
                  fontSize: "1.25rem",
                  background: "linear-gradient(135deg, #315E9C, #C89A4A)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  marginBottom: "0.75rem",
                }}
              >
                Festina
              </div>
            )}
            <p style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>{t("tagline")}</p>
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem" }}>
              {linkedin && (
                <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}>
                  <Linkedin size={20} />
                </a>
              )}
              {contactEmail && (
                <a href={`mailto:${contactEmail}`} aria-label="Email" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}>
                  <Mail size={20} />
                </a>
              )}
              {instagram && (
                <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}>
                  <Instagram size={20} />
                </a>
              )}
              {whatsapp && (
                <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}>
                  <WhatsAppIcon size={20} />
                </a>
              )}
              {youtube && (
                <a href={youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}>
                  <Youtube size={20} />
                </a>
              )}
              {tiktok && (
                <a href={tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}>
                  <TikTokIcon size={20} />
                </a>
              )}
              {x && (
                <a href={x} target="_blank" rel="noopener noreferrer" aria-label="X" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}>
                  <XIcon size={20} />
                </a>
              )}
            </div>
          </div>

          {/* Nav links */}
          <FooterSection title={t("navigation")}>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              {[
                { key: "home", href: "/" as const },
                { key: "about", href: "/sobre" as const },
                { key: "services", href: "/servicos" as const },
                { key: "peopleGrowth", href: "/people-growth" as const },
                { key: "pontoDeReplica", href: "/ponto-de-replica" as const },
                { key: "meaSententia", href: "/mea-sententia" as const },
                { key: "institucional", href: "/institucional" as const },
                { key: "portfolio", href: "/portfolio" as const },
                { key: "newsletter", href: "/conteudo" as const },
                { key: "media", href: "/na-midia" as const },
                { key: "sports", href: "/esportes" as const },
                { key: "contact", href: "/contato" as const },
              ]
                .filter(
                  (l) =>
                    (mediaEnabled || l.key !== "media") &&
                    (sportsEnabled || l.key !== "sports") &&
                    (portfolioEnabled || l.key !== "portfolio") &&
                    (institucionalEnabled || l.key !== "institucional")
                )
                .map(({ key, href }) => (
                <li key={key}>
                  <Link
                    href={href}
                    style={{ fontSize: "0.875rem", transition: "color 0.2s" }}
                  >
                    {nav(key as keyof typeof nav)}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterSection>

          {/* Services */}
          <FooterSection title={t("services")}>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              {["strategicConsulting", "digitalMarketing", "growth", "bi", "aiForBusiness", "training"].map((key) => (
                <li key={key}>
                  <Link href="/servicos" style={{ fontSize: "0.875rem", transition: "color 0.2s" }}>
                    {t(key as "strategicConsulting")}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterSection>

          {/* Resources */}
          <FooterSection title={t("resources")}>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              {[
                { key: "freeResources", label: t("freeResources"), href: "/recursos" as const },
                { key: "courses", label: nav("courses"), href: "/cursos" as const },
                { key: "aiLab", label: nav("aiLab"), href: "/laboratorio-ia" as const },
                { key: "academy", label: nav("academy"), href: "/academy" as const },
                { key: "tools", label: nav("tools"), href: "/ferramentas" as const },
                { key: "festinaTools", label: nav("festinaTools"), href: "/festina-tools" as const },
                { key: "faq", label: "FAQ", href: "/faq" as const },
              ]
                .filter((l) => coursesEnabled || l.key !== "courses")
                .filter((l) => festinaToolsEnabled || l.key !== "festinaTools")
                .filter((l) => aiLabEnabled || l.key !== "aiLab")
                .filter((l) => academyEnabled || l.key !== "academy")
                .map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} style={{ fontSize: "0.875rem", transition: "color 0.2s" }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterSection>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "1.5rem",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <p style={{ fontSize: "0.8125rem" }}>
            © {year} Grupo Festina. {t("rights")} {t("cnpj")}: 70.614.911/0001-94
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap" }}>
            <Link href="/normas-de-seguranca-e-privacidade" style={{ fontSize: "0.8125rem" }}>
              {t("privacy")}
            </Link>
            <Link href="/termos-de-uso" style={{ fontSize: "0.8125rem" }}>
              {t("terms")}
            </Link>
            <Link href="/direitos-autorais" style={{ fontSize: "0.8125rem" }}>
              {t("copyrightNotice")}
            </Link>
            <Link href="/cookies" style={{ fontSize: "0.8125rem" }}>
              Cookies
            </Link>
            <NextLink href="/admin" style={{ fontSize: "0.8125rem", color: "inherit" }}>
              {t("adminArea")}
            </NextLink>
            <ErrorReportButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
