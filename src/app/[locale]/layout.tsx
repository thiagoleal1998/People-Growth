import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Script from "next/script";
import NextTopLoader from "nextjs-toploader";
import { Analytics } from "@/components/Analytics";
import { ConsentGate } from "@/components/ConsentGate";
import { routing } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import { getFaqEntriesFromConfig } from "@/lib/faq";
import { jsonLdString } from "@/lib/json-ld";
import { ogImageUrl } from "@/lib/og-image";
import { hreflangAlternates, localizedUrl } from "@/lib/seo-url";
import "../globals.css";

type SiteConfigRow = { key: string; value: string | null };

async function getSiteConfig() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = (await (supabase as any).from("site_config").select("*")) as { data: SiteConfigRow[] | null };
  return Object.fromEntries((data ?? []).map((row) => [row.key, row.value ?? ""]));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  const config = await getSiteConfig();

  const titleKey = locale === "en" ? "seo_meta_title_en" : "seo_meta_title_pt";
  const descriptionKey = locale === "en" ? "seo_meta_description_en" : "seo_meta_description_pt";

  // Falls back to the favicon (the two hummingbirds mark, not the text
  // wordmark) when no og:image has been set in Configurações — a share
  // with no image at all looks broken (this is what WhatsApp showed with
  // nothing to pull), same reasoning as the article fallback in
  // [slug]/page.tsx. Routed through /api/og-image so it's always a real
  // 1200x630 file, since WhatsApp is known to silently drop images whose
  // declared dimensions don't match the real file. fit=contain (not the
  // default cover/crop): the mark is a square, transparent PNG, and
  // "cover" would crop into it rather than show it whole.
  const ogImage = config.seo_og_image
    ? ogImageUrl(config.seo_og_image)
    : ogImageUrl(config.favicon_url || config.logo_url || null, { fit: "contain", bg: "ffffff" });

  return {
    title: {
      default:
        config[titleKey] ||
        (locale === "en"
          ? "Grupo Festina | People & Growth, Ponto de Réplica and Mea Sententia"
          : "Grupo Festina | People & Growth, Ponto de Réplica e Mea Sententia"),
      template: "%s | Grupo Festina",
    },
    description: config[descriptionKey] || t("heroSubtitle"),
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br"
    ),
    // The default/fallback alternates for any page that doesn't set its own
    // (in practice, just the homepage itself) — every other page under
    // (public)/ sets its own via hreflangAlternates(), which fully
    // overrides this rather than merging with it.
    alternates: hreflangAlternates("/", locale === "en" ? "en" : "pt"),
    // No manual `icons` entry here: src/app/icon.ts auto-generates the
    // <link rel="icon"> tag, proxied through our own domain.
    openGraph: {
      type: "website",
      locale: locale === "pt" ? "pt_BR" : "en_US",
      siteName: "Grupo Festina",
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      site: config.seo_twitter_handle || undefined,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: {
      index: true,
      follow: true,
    },
    verification: config.seo_google_verification
      ? { google: config.seo_google_verification }
      : undefined,
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "pt" | "en")) {
    notFound();
  }

  const messages = await getMessages();
  const t = await getTranslations({ locale, namespace: "home" });
  const config = await getSiteConfig();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";
  const summaryKey = locale === "en" ? "geo_ai_summary_en" : "geo_ai_summary_pt";

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Festina",
    url: siteUrl,
    logo: config.logo_url || undefined,
    description: config[summaryKey] || t("heroSubtitle"),
    email: config.contact_email || undefined,
    sameAs: [config.linkedin, config.instagram].filter(Boolean),
  };

  // Enables the "sitelinks search box" rich result and gives AI answer
  // engines a machine-readable way to point a query straight at /buscar.
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Grupo Festina",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${localizedUrl("/buscar", locale === "en" ? "en" : "pt")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const faqEntries = getFaqEntriesFromConfig(config, locale);

  const faqSchema = faqEntries.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqEntries.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  } : null;

  const themeScript = `
(function () {
  try {
    var theme = localStorage.getItem("site-theme");
    if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
  } catch (e) {}
})();
`;

  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <head>
        <link rel="alternate" type="application/rss+xml" title="Festina — Mea Sententia" href="/rss.xml" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(websiteSchema) }}
        />
        {faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdString(faqSchema) }}
          />
        )}
        {/* Gated behind the cookie banner's "Entendi" click — see
            src/lib/cookie-consent.ts — so these don't load until the
            visitor actually consents, matching what the banner's own text
            promises (LGPD). */}
        <ConsentGate>
          {config.ga4_measurement_id && (
            <>
              <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${config.ga4_measurement_id}`}
                strategy="afterInteractive"
              />
              <Script id="ga4-init" strategy="afterInteractive">
                {`
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${config.ga4_measurement_id}');
                `}
              </Script>
            </>
          )}
          {config.meta_pixel_id && (
            <>
              <Script id="meta-pixel-init" strategy="afterInteractive">
                {`
                  !function(f,b,e,v,n,t,s)
                  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                  n.queue=[];t=b.createElement(e);t.async=!0;
                  t.src=v;s=b.getElementsByTagName(e)[0];
                  s.parentNode.insertBefore(t,s)}(window, document,'script',
                  'https://connect.facebook.net/en_US/fbevents.js');
                  fbq('init', '${config.meta_pixel_id}');
                  fbq('track', 'PageView');
                `}
              </Script>
              <noscript>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  height="1"
                  width="1"
                  alt=""
                  style={{ display: "none" }}
                  src={`https://www.facebook.com/tr?id=${config.meta_pixel_id}&ev=PageView&noscript=1`}
                />
              </noscript>
            </>
          )}
          {config.linkedin_partner_id && (
            <>
              <Script id="linkedin-insight-init" strategy="afterInteractive">
                {`
                  _linkedin_partner_id = "${config.linkedin_partner_id}";
                  window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
                  window._linkedin_data_partner_ids.push(_linkedin_partner_id);
                  (function(l) {
                    if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
                    window.lintrk.q=[]}
                    var s = document.getElementsByTagName("script")[0];
                    var b = document.createElement("script");
                    b.type = "text/javascript";b.async = true;
                    b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
                    s.parentNode.insertBefore(b, s);
                  })(window.lintrk);
                `}
              </Script>
              <noscript>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  height="1"
                  width="1"
                  alt=""
                  style={{ display: "none" }}
                  src={`https://px.ads.linkedin.com/collect/?pid=${config.linkedin_partner_id}&fmt=gif`}
                />
              </noscript>
            </>
          )}
        </ConsentGate>
        <NextTopLoader color="#315E9C" height={3} showSpinner={false} />
        <Analytics />
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
