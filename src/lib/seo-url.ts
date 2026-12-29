import { routing } from "@/i18n/routing";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";

// Resolves a pt-style key from routing.ts's own pathnames map into the real
// per-locale segment (e.g. "/sobre" -> "/about" for en) — the single source
// of truth for what a route's URL looks like in each locale, instead of
// hand-rolling "/en" + the pt path (which produced wrong, redirecting URLs
// in both the sitemap and, before this helper existed, nowhere at all for
// canonical/hreflang tags).
export function resolveLocalizedPath(key: keyof typeof routing.pathnames, locale: "pt" | "en", params: Record<string, string> = {}): string {
  const entry = routing.pathnames[key];
  let path: string = typeof entry === "string" ? entry : entry[locale];
  for (const [name, value] of Object.entries(params)) {
    path = path.replace(`[${name}]`, value);
  }
  return path;
}

export function localizedUrl(key: keyof typeof routing.pathnames, locale: "pt" | "en", params?: Record<string, string>): string {
  const path = resolveLocalizedPath(key, locale, params);
  return path === "/" ? `${baseUrl}/${locale}` : `${baseUrl}/${locale}${path}`;
}

// Drop-in value for a page's `generateMetadata` return: `alternates:
// hreflangAlternates(key, locale, params)`. pt is x-default since it's the
// site's defaultLocale (routing.ts).
export function hreflangAlternates(key: keyof typeof routing.pathnames, locale: "pt" | "en", params?: Record<string, string>) {
  return {
    canonical: localizedUrl(key, locale, params),
    languages: {
      pt: localizedUrl(key, "pt", params),
      en: localizedUrl(key, "en", params),
      "x-default": localizedUrl(key, "pt", params),
    },
  };
}
