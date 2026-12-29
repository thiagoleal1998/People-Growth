import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Linkedin, Instagram, Mail, Globe, Newspaper, Briefcase, Share2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { ZoomableAvatar } from "@/components/ZoomableAvatar";
import { createClient } from "@/lib/supabase/server";
import { pickLocale } from "@/lib/locale-content";
import type { Columnist } from "@/types/database.types";
import { isColumnistPubliclyVisible } from "@/lib/founder-data";
import { ogImageUrl } from "@/lib/og-image";
import { localizedUrl } from "@/lib/seo-url";

export const revalidate = 300;

async function getCard(slug: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const { data: columnist } = await client.from("columnists").select("*").eq("slug", slug).eq("status", "active").single();
  if (!columnist || !isColumnistPubliclyVisible(columnist)) return null;

  const [{ count: articleCount }, { count: projectCount }] = await Promise.all([
    client.from("articles").select("id", { count: "exact", head: true }).eq("columnist_id", columnist.id).eq("status", "published"),
    client.from("columnist_projects").select("id", { count: "exact", head: true }).eq("columnist_id", columnist.id).eq("is_public", true),
  ]);

  return { columnist: columnist as Columnist, articleCount: articleCount ?? 0, projectCount: projectCount ?? 0 };
}

function cardUrl(locale: string, slug: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";
  const path = locale === "en" ? `/en/card/${slug}` : `/pt/cartao/${slug}`;
  return `${baseUrl}${path}`;
}

function portfolioUrl(locale: string, slug: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";
  const path = locale === "en" ? `/en/content/columnist/${slug}?tab=projetos` : `/pt/conteudo/colunista/${slug}?tab=projetos`;
  return `${baseUrl}${path}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const result = await getCard(slug);
  if (!result) return { title: "Não encontrado" };

  const { columnist } = result;
  const description = pickLocale(locale, columnist.role_pt, columnist.role_en) ?? undefined;
  const title = locale === "en" ? `${columnist.name} — Digital business card` : `${columnist.name} — Cartão de visita digital`;
  const ogImage = ogImageUrl(columnist.photo_url, { fit: "contain", bg: "0d1b2a" });
  // Canonical points at the full profile page (/sobre/[slug]), not at this
  // page itself — this is a lightweight share link whose content is a
  // subset of the real profile, so pointing search engines there avoids
  // this card competing with it as duplicate content while still letting
  // the share link exist and work on its own.
  const profileUrl = localizedUrl("/sobre/[slug]", locale === "en" ? "en" : "pt", { slug });
  const profileUrlPt = localizedUrl("/sobre/[slug]", "pt", { slug });
  const profileUrlEn = localizedUrl("/sobre/[slug]", "en", { slug });

  return {
    title,
    description,
    alternates: {
      canonical: profileUrl,
      languages: { pt: profileUrlPt, en: profileUrlEn, "x-default": profileUrlPt },
    },
    openGraph: {
      type: "profile",
      title,
      description,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
      siteName: "Grupo Festina",
      locale: locale === "pt" ? "pt_BR" : "en_US",
    },
    twitter: { card: "summary_large_image", title, description, images: ogImage ? [ogImage] : undefined },
  };
}

// Deliberately NOT under (public)/ — this is a standalone share link
// (vCard-style), with none of the site's own chrome (Navbar, Footer,
// SocialSidebar, WhatsAppChannelFloatingButton, CookieBanner, CategoryNav),
// per the request that this page show only the card itself. Living outside
// that route group means it skips (public)/layout.tsx entirely instead of
// needing a CategoryNavVisibility-style opt-out for each piece of chrome.
export default async function BusinessCardPage({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const result = await getCard(slug);
  if (!result) notFound();
  const { columnist, articleCount, projectCount } = result;

  const url = cardUrl(locale, columnist.slug);
  const defaultShareMessage =
    locale === "en" ? `Check out ${columnist.name}'s work at Grupo Festina:` : `Conheça o trabalho de ${columnist.name} no Grupo Festina:`;
  const customShareMessage = pickLocale(locale, columnist.whatsapp_share_message_pt, columnist.whatsapp_share_message_en);
  const shareMessage = customShareMessage || defaultShareMessage;
  const shareHref = `https://wa.me/?text=${encodeURIComponent(`${shareMessage} ${url}`)}`;

  // Same custom message as the card share (if the columnist set one) — just
  // pointed at the portfolio tab instead of the card itself, for sharing
  // only the projects rather than the whole profile.
  const portfolioDefaultMessage =
    locale === "en" ? `Check out ${columnist.name}'s portfolio at Grupo Festina:` : `Confira o portfólio de ${columnist.name} no Grupo Festina:`;
  const portfolioShareHref = `https://wa.me/?text=${encodeURIComponent(`${customShareMessage || portfolioDefaultMessage} ${portfolioUrl(locale, columnist.slug)}`)}`;

  const contactLinks: { href: string; label: string; icon: ReactNode }[] = [];
  if (columnist.whatsapp_url) contactLinks.push({ href: columnist.whatsapp_url, label: "WhatsApp", icon: <WhatsAppIcon size={18} /> });
  if (columnist.email) contactLinks.push({ href: `mailto:${columnist.email}`, label: "E-mail", icon: <Mail size={18} /> });
  if (columnist.linkedin_url) contactLinks.push({ href: columnist.linkedin_url, label: "LinkedIn", icon: <Linkedin size={18} /> });
  if (columnist.instagram_url) contactLinks.push({ href: columnist.instagram_url, label: "Instagram", icon: <Instagram size={18} /> });
  if (columnist.website_url) contactLinks.push({ href: columnist.website_url, label: locale === "en" ? "Website" : "Site", icon: <Globe size={18} /> });

  return (
    <section style={{ backgroundColor: "var(--site-surface-alt)", padding: "3rem 1rem 4rem", minHeight: "100vh" }}>
      <div style={{ maxWidth: "440px", margin: "0 auto", backgroundColor: "var(--site-bg)", borderRadius: "1.5rem", border: "1px solid var(--site-border)", overflow: "hidden", boxShadow: "0 20px 60px -20px rgba(13,27,42,0.25)" }}>
        <div style={{ background: "linear-gradient(135deg, #0d1b2a 0%, #1a1f3e 100%)", padding: "2.5rem 1.75rem 2rem", textAlign: "center", color: "white" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.25rem" }}>
            <ZoomableAvatar photoUrl={columnist.photo_url} name={columnist.name} size="6.5rem" />
          </div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.25rem", overflowWrap: "anywhere" }}>{columnist.name}</h1>
          {columnist.role_pt && (
            <p style={{ color: "#C89A4A", fontWeight: 600, fontSize: "0.9375rem" }}>{pickLocale(locale, columnist.role_pt, columnist.role_en)}</p>
          )}
          {columnist.tagline_pt && (
            <p style={{ color: "rgba(255,255,255,0.7)", lineHeight: 1.6, marginTop: "0.875rem", fontSize: "0.875rem", fontStyle: "italic", overflowWrap: "anywhere" }}>
              &ldquo;{pickLocale(locale, columnist.tagline_pt, columnist.tagline_en)}&rdquo;
            </p>
          )}
        </div>

        <div style={{ padding: "1.75rem" }}>
          {contactLinks.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginBottom: "1.5rem" }}>
              {contactLinks.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: "0.75rem", border: "1px solid var(--site-border)", color: "var(--site-text)", textDecoration: "none", fontWeight: 700, fontSize: "0.875rem" }}
                >
                  {c.icon} {c.label}
                </a>
              ))}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginBottom: "1.5rem" }}>
            {articleCount > 0 && (
              <Link
                href={{ pathname: "/conteudo/colunista/[slug]", params: { slug: columnist.slug } }}
                style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: "0.75rem", backgroundColor: "var(--site-surface-alt)", color: "var(--site-text)", textDecoration: "none", fontWeight: 700, fontSize: "0.875rem" }}
              >
                <Newspaper size={18} /> {locale === "en" ? "Articles" : "Artigos"}
              </Link>
            )}
            {projectCount > 0 && (
              <Link
                href={{ pathname: "/conteudo/colunista/[slug]", params: { slug: columnist.slug }, query: { tab: "projetos" } }}
                style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: "0.75rem", backgroundColor: "var(--site-surface-alt)", color: "var(--site-text)", textDecoration: "none", fontWeight: 700, fontSize: "0.875rem" }}
              >
                <Briefcase size={18} /> {locale === "en" ? "Portfolio" : "Portfólio"}
              </Link>
            )}
            <Link
              href={{ pathname: "/sobre/[slug]", params: { slug: columnist.slug } }}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0.625rem 1rem", color: "var(--site-text-secondary)", textDecoration: "underline", fontWeight: 600, fontSize: "0.8125rem" }}
            >
              {locale === "en" ? "Full profile" : "Perfil completo"}
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            <a
              href={shareHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.625rem", padding: "0.875rem", borderRadius: "0.75rem", backgroundColor: "#25D366", color: "white", textDecoration: "none", fontWeight: 700, fontSize: "0.9375rem" }}
            >
              <Share2 size={18} /> {locale === "en" ? "Share card on WhatsApp" : "Compartilhar cartão no WhatsApp"}
            </a>
            {projectCount > 0 && (
              <a
                href={portfolioShareHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.625rem", padding: "0.875rem", borderRadius: "0.75rem", border: "1px solid #25D366", color: "#1b9e4b", textDecoration: "none", fontWeight: 700, fontSize: "0.9375rem" }}
              >
                <Share2 size={18} /> {locale === "en" ? "Share portfolio on WhatsApp" : "Compartilhar portfólio no WhatsApp"}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
