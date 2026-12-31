import { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { articlePath } from "@/lib/article-url";
import { institucionalPath } from "@/lib/institucional-url";
import { routing } from "@/i18n/routing";
import { localizedUrl } from "@/lib/seo-url";
import { isColumnistPubliclyVisible } from "@/lib/founder-data";
import { FESTINA_TOOLS } from "@/lib/festina-tools/registry";
import { AI_LAB_TOOLS } from "@/lib/ai-lab/registry";
import type { Article, Columnist, InstitutionalPost } from "@/types/database.types";

type AcademySitemapCourse = { slug: string; updated_at: string | null };
type AcademySitemapLesson = { slug: string; module_id: string; status: string; updated_at: string | null };
type AcademySitemapModule = { id: string; course_id: string };

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";

// Keys into routing.ts's own pathnames map — resolving through it (instead of
// hand-rolling "/en" + the pt path) is what keeps these in sync with the
// actual per-locale URL segments (e.g. "/sobre" -> "/about"); hardcoding used
// to produce ~12 EN sitemap URLs that just 307/308-redirected to the real ones.
const routes: { key: keyof typeof routing.pathnames; priority: number }[] = [
  { key: "/", priority: 1.0 },
  { key: "/sobre", priority: 0.9 },
  { key: "/curriculo", priority: 0.8 },
  { key: "/portfolio", priority: 0.8 },
  { key: "/servicos", priority: 0.9 },
  { key: "/people-growth", priority: 0.8 },
  { key: "/ponto-de-replica", priority: 0.8 },
  { key: "/mea-sententia", priority: 0.8 },
  { key: "/institucional", priority: 0.7 },
  { key: "/conteudo", priority: 0.9 },
  { key: "/cursos", priority: 0.7 },
  { key: "/laboratorio-ia", priority: 0.8 },
  { key: "/academy", priority: 0.8 },
  { key: "/academy/cursos", priority: 0.7 },
  { key: "/recursos", priority: 0.8 },
  { key: "/na-midia", priority: 0.6 },
  { key: "/ferramentas", priority: 0.6 },
  { key: "/festina-tools", priority: 0.8 },
  { key: "/depoimentos", priority: 0.7 },
  { key: "/contato", priority: 0.8 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales: ("pt" | "en")[] = ["pt", "en"];

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: configRows } = await client.from("site_config").select("key,value").in("key", ["media_enabled", "portfolio_enabled", "courses_enabled", "institucional_enabled", "festina_tools_enabled", "ai_lab_enabled", "academy_enabled"]);
  const configByKey = Object.fromEntries(((configRows ?? []) as { key: string; value: string | null }[]).map((c) => [c.key, c.value]));
  const mediaEnabled = configByKey.media_enabled !== "false";
  const portfolioEnabled = configByKey.portfolio_enabled !== "false";
  const coursesEnabled = configByKey.courses_enabled !== "false";
  const institucionalEnabled = configByKey.institucional_enabled !== "false";
  const festinaToolsEnabled = configByKey.festina_tools_enabled !== "false";
  const aiLabEnabled = configByKey.ai_lab_enabled !== "false";
  const academyEnabled = configByKey.academy_enabled !== "false";

  // Static marketing pages have no backing row to date, so there is no real
  // "last modified" to report — omitting it (rather than always claiming
  // "today") is the behavior Google's own docs recommend when it's unknown.
  const staticEntries: MetadataRoute.Sitemap = routes
    .filter(
      ({ key }) =>
        (mediaEnabled || key !== "/na-midia") &&
        (portfolioEnabled || key !== "/portfolio") &&
        (coursesEnabled || key !== "/cursos") &&
        (institucionalEnabled || key !== "/institucional") &&
        (festinaToolsEnabled || key !== "/festina-tools") &&
        (aiLabEnabled || key !== "/laboratorio-ia") &&
        (academyEnabled || (key !== "/academy" && key !== "/academy/cursos"))
    )
    .flatMap(({ key, priority }) =>
      locales.map((locale) => ({
        url: localizedUrl(key, locale),
        changeFrequency: "weekly" as const,
        priority,
      }))
    );

  const { data } = await client
    .from("articles")
    // "categories!category_id" disambiguates the embed now that articles has a second
    // FK path to categories through the article_categories join table (multi-category).
    .select("slug, format, updated_at, published_at, categories!category_id(slug)")
    .eq("status", "published");

  type ArticleRow = Pick<Article, "slug" | "format" | "updated_at" | "published_at"> & { categories: { slug: string } | null };
  const articleEntries: MetadataRoute.Sitemap = ((data ?? []) as ArticleRow[]).flatMap((a) =>
    locales.map((locale) => ({
      url: `${baseUrl}${articlePath(a, a.categories?.slug, locale)}`,
      lastModified: new Date(a.updated_at ?? a.published_at ?? Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))
  );

  const { data: institutionalData } = institucionalEnabled
    ? await client.from("institutional_posts").select("slug, published_at, updated_at").eq("status", "published")
    : { data: [] };
  const institutionalEntries: MetadataRoute.Sitemap = ((institutionalData ?? []) as Pick<InstitutionalPost, "slug" | "published_at" | "updated_at">[]).flatMap((p) =>
    locales.map((locale) => ({
      url: `${baseUrl}${institucionalPath(p, locale)}`,
      lastModified: new Date(p.updated_at ?? p.published_at ?? Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  const { data: servicesData } = await client.from("services").select("slug, updated_at").eq("status", "active");
  const servicesEntries: MetadataRoute.Sitemap = ((servicesData ?? []) as { slug: string; updated_at: string | null }[]).flatMap((s) =>
    locales.map((locale) => ({
      url: localizedUrl("/servicos/[slug]", locale, { slug: s.slug }),
      lastModified: s.updated_at ? new Date(s.updated_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  const portfolioCasesEnabled = portfolioEnabled;
  const { data: portfolioData } = portfolioCasesEnabled
    ? await client.from("portfolio_cases").select("slug, updated_at").eq("status", "active")
    : { data: [] };
  const portfolioEntries: MetadataRoute.Sitemap = ((portfolioData ?? []) as { slug: string; updated_at: string | null }[]).flatMap((p) =>
    locales.map((locale) => ({
      url: localizedUrl("/portfolio/[slug]", locale, { slug: p.slug }),
      lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }))
  );

  const { data: columnistsData } = await client.from("columnists").select("*").eq("status", "active");
  const visibleColumnists = ((columnistsData ?? []) as Columnist[]).filter(isColumnistPubliclyVisible);
  const columnistEntries: MetadataRoute.Sitemap = visibleColumnists.flatMap((c) =>
    locales.map((locale) => ({
      url: localizedUrl("/sobre/[slug]", locale, { slug: c.slug }),
      lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );
  const columnistContentEntries: MetadataRoute.Sitemap = visibleColumnists.flatMap((c) =>
    locales.map((locale) => ({
      url: localizedUrl("/conteudo/colunista/[slug]", locale, { slug: c.slug }),
      lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }))
  );

  const festinaToolsEntries: MetadataRoute.Sitemap = festinaToolsEnabled
    ? FESTINA_TOOLS.flatMap((tool) =>
        locales.map((locale) => ({
          url: localizedUrl("/festina-tools/[slug]", locale, { slug: tool.slug }),
          changeFrequency: "monthly" as const,
          priority: 0.7,
        }))
      )
    : [];

  const aiLabEntries: MetadataRoute.Sitemap = aiLabEnabled
    ? AI_LAB_TOOLS.flatMap((tool) =>
        locales.map((locale) => ({
          url: localizedUrl("/laboratorio-ia/[slug]", locale, { slug: tool.slug }),
          changeFrequency: "monthly" as const,
          priority: 0.7,
        }))
      )
    : [];

  let academyEntries: MetadataRoute.Sitemap = [];
  if (academyEnabled) {
    const { data: coursesData } = await client.from("academy_courses").select("id, slug, updated_at").eq("status", "active");
    const courses = (coursesData ?? []) as (AcademySitemapCourse & { id: string })[];
    const courseIdToSlug = new Map(courses.map((c) => [c.id, c.slug]));

    const courseEntries: MetadataRoute.Sitemap = courses.flatMap((c) =>
      locales.map((locale) => ({
        url: localizedUrl("/academy/cursos/[slug]", locale, { slug: c.slug }),
        lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }))
    );

    const { data: modulesData } = await client.from("academy_modules").select("id, course_id").in("course_id", courses.map((c) => c.id));
    const modules = (modulesData ?? []) as AcademySitemapModule[];
    const moduleIdToCourseSlug = new Map(modules.map((m) => [m.id, courseIdToSlug.get(m.course_id)]));

    const { data: lessonsData } = await client
      .from("academy_lessons")
      .select("slug, module_id, status, updated_at")
      .eq("status", "published")
      .in("module_id", modules.map((m) => m.id));
    const lessons = (lessonsData ?? []) as AcademySitemapLesson[];

    const lessonEntries: MetadataRoute.Sitemap = lessons.flatMap((l) => {
      const courseSlug = moduleIdToCourseSlug.get(l.module_id);
      if (!courseSlug) return [];
      return locales.map((locale) => ({
        url: localizedUrl("/academy/cursos/[slug]/aulas/[aula]", locale, { slug: courseSlug, aula: l.slug }),
        lastModified: l.updated_at ? new Date(l.updated_at) : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }));
    });

    academyEntries = [...courseEntries, ...lessonEntries];
  }

  return [...staticEntries, ...articleEntries, ...institutionalEntries, ...servicesEntries, ...portfolioEntries, ...columnistEntries, ...columnistContentEntries, ...festinaToolsEntries, ...aiLabEntries, ...academyEntries];
}
