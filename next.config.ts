import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  async redirects() {
    // The old "Mea Sententia" content section (news + opinion mixed together)
    // moved from /mea-sententia to /conteudo — categories and author archives
    // there mixed both formats, so nesting them under the opinion-column
    // brand name was misleading. These keep old shared/indexed deep links
    // working. /mea-sententia itself is reclaimed by a real page now (the
    // Festina brand's opinion-only listing, format: "opiniao"), so unlike
    // before, the bare path and its EN equivalent are deliberately NOT
    // redirected here — only sub-paths that belonged to the old mixed page.
    return [
      { source: "/pt/mea-sententia/:path+", destination: "/pt/conteudo/:path+", permanent: true },
      { source: "/en/mea-sententia/autor/:slug", destination: "/en/content/columnist/:slug", permanent: true },
      { source: "/en/mea-sententia/colunistas", destination: "/en/content/columnists", permanent: true },
      { source: "/en/mea-sententia/categoria/:slug", destination: "/en/content/category/:slug", permanent: true },
      { source: "/en/mea-sententia/:slug", destination: "/en/content/:slug", permanent: true },
      // "O que é a People & Growth" became "O que é o Grupo Festina" — the
      // page now opens with the group and its brands, with the People &
      // Growth origin story and philosophy as the rest of it.
      { source: "/pt/sobre/o-que-e-people-and-growth", destination: "/pt/sobre/o-que-e-o-grupo-festina", permanent: true },
      { source: "/en/about/what-is-people-and-growth", destination: "/en/about/what-is-grupo-festina", permanent: true },
      // "Autor"/"author" terminology renamed to "colunista"/"columnist"
      // site-wide — keeps old shared/indexed profile links working.
      { source: "/pt/conteudo/autor/:slug", destination: "/pt/conteudo/colunista/:slug", permanent: true },
      { source: "/en/content/author/:slug", destination: "/en/content/columnist/:slug", permanent: true },
    ];
  },
  async headers() {
    // Report-Only: calibration phase before any enforcing CSP. Nothing here
    // blocks a single request — the browser just POSTs a violation report
    // to /api/csp-report (logged to Vercel Function Logs) whenever
    // something would have been blocked under this policy. Directives are
    // calibrated against every external script/embed this codebase actually
    // loads (GA4, Meta Pixel, LinkedIn Insight, YouTube, Vimeo, Instagram
    // embeds, Supabase Storage) — real violation reports from production
    // may still turn up gaps (e.g. markdown-lite's inline onclick on video
    // thumbnails needs script-src-attr 'unsafe-inline', already included)
    // before this is ever promoted to a real, enforcing policy.
    const cspReportOnly = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net https://snap.licdn.com https://www.instagram.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
      "script-src-attr 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://*.supabase.co https://www.facebook.com https://px.ads.linkedin.com https://snap.licdn.com",
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.instagram.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "report-uri /api/csp-report",
      "report-to csp-endpoint",
    ].join("; ");

    return [
      {
        // Applies to every route; a strict *enforcing* Content-Security-Policy
        // is deliberately left out — the site embeds YouTube iframes and
        // loads GA4/Meta Pixel/LinkedIn Insight scripts, and getting a CSP
        // wrong silently breaks those with no way to visually verify it
        // here. The Report-Only policy below is the calibration step before
        // that ever ships as enforcing.
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Content-Security-Policy-Report-Only", value: cspReportOnly },
          { key: "Reporting-Endpoints", value: 'csp-endpoint="/api/csp-report"' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
