import { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /colunista and /equipe are login-gated internal panels (see
        // src/proxy.ts) with no public content of their own — /tarefas is
        // deliberately NOT listed here: /tarefas/[id] serves a real,
        // intentional link-preview page to unauthenticated visitors (see
        // its own generateMetadata), it just shouldn't be *indexed* (fixed
        // via robots: { index: false } on that page instead of blocking
        // crawl access to it here).
        disallow: ["/admin/", "/api/", "/colunista/", "/equipe/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
