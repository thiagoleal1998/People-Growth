import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, Clock, Calendar, ChevronRight, Linkedin, Instagram, Globe } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { NewsletterForm } from "@/components/NewsletterForm";
import { FormatTag } from "@/components/FormatTag";
import { PEOPLE_GROWTH_LOGO_URL, PONTO_DE_REPLICA_LOGO_URL, MEA_SENTENTIA_LOGO_URL } from "@/lib/brand-logos";
import { ShareButtons } from "@/components/ShareButtons";
import { WhatsAppChannelArticleCTA } from "@/components/WhatsAppChannelCTA";
import { Comments } from "@/components/Comments";
import { AdBanner } from "@/components/AdBanner";
import { MostRead } from "@/components/MostRead";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ArticleBody } from "@/components/ArticleBody";
import { createClient } from "@/lib/supabase/server";
import { renderMarkdownLite, stripMarkdownLite, extractH2Headings } from "@/lib/markdown-lite";
import { ArticleToc } from "@/components/ArticleToc";
import { toYouTubeEmbedUrl } from "@/lib/youtube";
import { articleHref, articlePath, FORMAT_SEGMENT, UNCATEGORIZED_SEGMENT } from "@/lib/article-url";
import { ogImageUrl } from "@/lib/og-image";
import { jsonLdString } from "@/lib/json-ld";
import { localizedUrl } from "@/lib/seo-url";
import { pickLocale } from "@/lib/locale-content";
import { aiDisclosureText } from "@/lib/ai-disclosure";
import { aboutColumnistLabel, isColumnistPubliclyVisible, joinColumnistNames } from "@/lib/founder-data";
import { readableTextOn } from "@/lib/color-contrast";
import type { Article, Category, Columnist, Comment } from "@/types/database.types";
import { HideSideRails } from "@/components/HideSideRails";

export const revalidate = 300;

// No loading.tsx for this route (or its [segment] ancestor) — this page
// calls permanentRedirect() when the URL's format/category segments are
// stale, and a loading.tsx anywhere in the ancestor chain silently
// swallows that redirect in this Next.js version, serving a 200 with no
// redirect instead. Confirmed by isolated reproduction.
type ArticleWithCategory = Article & { categories: Pick<Category, "slug"> | null };

async function getArticle(slug: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  // "categories!category_id" disambiguates every embed below: articles now has a
  // second FK path to categories through the article_categories join table (added
  // for multi-category tagging), which PostgREST otherwise refuses to embed as an
  // ambiguous relationship.
  const { data: article } = await client
    .from("articles")
    .select("*, categories!category_id(slug)")
    .eq("slug", slug)
    .eq("status", "published")
    .single();
  if (!article) return null;

  const [categoryRes, columnistRes, commentsRes, allColumnistsRes, coauthorsRes, logoConfigRes] = await Promise.all([
    article.category_id ? client.from("categories").select("*").eq("id", article.category_id).single() : Promise.resolve({ data: null }),
    article.columnist_id ? client.from("columnists").select("*").eq("id", article.columnist_id).single() : Promise.resolve({ data: null }),
    client.from("comments").select("*").eq("article_id", article.id).eq("status", "approved").order("created_at", { ascending: false }),
    client.from("columnists").select("*"),
    client.from("article_coauthors").select("columnist_id").eq("article_id", article.id),
    client.from("site_config").select("value").eq("key", "logo_url").maybeSingle(),
  ]);
  // Used to show "Por {colunista}" on each "Leia também" card below — a
  // separate fetch of every columnist rather than a join, matching the same
  // pattern already used on the homepage/category/search listings.
  const columnistById = new Map(((allColumnistsRes.data ?? []) as Columnist[]).map((a) => [a.id, a]));
  // Collaborative pieces: primary columnist plus any co-columnists, resolved
  // through the same columnistById map rather than a second roundtrip.
  const coauthors = ((coauthorsRes.data ?? []) as { columnist_id: string }[])
    .map((row) => columnistById.get(row.columnist_id))
    .filter((a): a is Columnist => Boolean(a));

  let related: ArticleWithCategory[] = [];
  if (article.category_id) {
    const { data } = await client
      .from("articles")
      .select("*, categories!category_id(slug)")
      .eq("status", "published")
      .eq("category_id", article.category_id)
      .neq("id", article.id)
      .order("published_at", { ascending: false })
      .limit(3);
    related = (data ?? []) as ArticleWithCategory[];
  }
  if (related.length < 3) {
    const { data } = await client
      .from("articles")
      .select("*, categories!category_id(slug)")
      .eq("status", "published")
      .neq("id", article.id)
      .order("published_at", { ascending: false })
      .limit(3 + related.length);
    const fill = ((data ?? []) as ArticleWithCategory[]).filter((a) => !related.some((r) => r.id === a.id));
    related = [...related, ...fill].slice(0, 3);
  }

  return {
    article: article as ArticleWithCategory,
    category: categoryRes.data as Category | null,
    columnist: columnistRes.data as Columnist | null,
    coauthors,
    comments: (commentsRes.data ?? []) as Comment[],
    related,
    columnistById,
    logoUrl: (logoConfigRes.data?.value as string | undefined) || null,
  };
}

// The dynamic segment is named "segment" (not "format") because the sibling
// legacy-redirect route at /conteudo/[segment]/page.tsx uses a single [slug]
// param there — Next.js requires sibling dynamic routes at the same
// directory level to share one param name.
type RouteParams = { slug: string; segment: string; category: string; locale: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const result = await getArticle(slug);
  if (!result) return { title: "Artigo não encontrado" };

  const title = pickLocale(locale, result.article.seo_title_pt, result.article.seo_title_en) || pickLocale(locale, result.article.title_pt, result.article.title_en);
  const description = pickLocale(locale, result.article.seo_desc_pt, result.article.seo_desc_en) || pickLocale(locale, result.article.excerpt_pt, result.article.excerpt_en) || undefined;
  // openGraph/twitter titles are set explicitly below, which bypasses the
  // root layout's title.template ("%s | Grupo Festina") entirely — that
  // template only ever applies to the plain <title> string, so the brand
  // suffix has to be added here by hand for link-preview cards to show it.
  const ogTitle = `${title} | Grupo Festina`;
  const allColumnistNames = [result.columnist, ...result.coauthors].filter((a): a is Columnist => Boolean(a)).map((a) => a.name);

  // Falls back to the site-wide default OG image (admin-configurable, same
  // one the homepage uses) when the article itself has no cover — a share
  // with no image at all looks broken, same as one whose image a crawler
  // silently drops.
  let coverSrc = result.article.cover_image;
  if (!coverSrc) {
    const supabase = await createClient();
    const { data } = await (supabase as any).from("site_config").select("value").eq("key", "seo_og_image").maybeSingle();
    coverSrc = (data?.value as string | undefined) || null;
  }
  const ogImage = ogImageUrl(coverSrc);
  const images = ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined;
  const url = articlePath(result.article, result.article.categories?.slug, locale === "en" ? "en" : "pt");
  const metaSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";
  const ptCanonical = `${metaSiteUrl}${articlePath(result.article, result.article.categories?.slug, "pt")}`;
  const enCanonical = `${metaSiteUrl}${articlePath(result.article, result.article.categories?.slug, "en")}`;

  return {
    title,
    description,
    alternates: {
      canonical: locale === "en" ? enCanonical : ptCanonical,
      languages: { pt: ptCanonical, en: enCanonical, "x-default": ptCanonical },
    },
    openGraph: {
      type: "article",
      title: ogTitle,
      description,
      images,
      url,
      siteName: "Grupo Festina",
      locale: locale === "pt" ? "pt_BR" : "en_US",
      publishedTime: result.article.published_at ?? undefined,
      authors: allColumnistNames.length > 0 ? allColumnistNames : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { slug, segment: format, category, locale } = await params;
  const result = await getArticle(slug);

  if (!result) notFound();

  const tc = await getTranslations({ locale, namespace: "common" });
  const tNav = await getTranslations({ locale, namespace: "nav" });

  const { article, category: categoryRow, columnist, coauthors, comments, related, columnistById, logoUrl } = result;
  // Primary columnist plus any co-columnists, in that order, de-duplicated —
  // used everywhere the article's byline/credits are shown.
  const allColumnists = [columnist, ...coauthors]
    .filter((a): a is Columnist => Boolean(a))
    .filter((a, i, arr) => arr.findIndex((b) => b.id === a.id) === i);

  // A sidebar table of contents only earns its place on a long article —
  // one or zero "## " headings isn't worth a box of its own.
  const articleChapters = extractH2Headings(pickLocale(locale, article.content_pt, article.content_en));

  // Self-healing canonical URL: if the format/category in the address bar
  // doesn't match this article's actual data (stale link, category changed
  // since, wrong format guessed), permanently redirect to the correct one
  // instead of serving the same content at two different URLs.
  const canonicalFormat = FORMAT_SEGMENT[article.format];
  const canonicalCategory = article.categories?.slug || UNCATEGORIZED_SEGMENT;
  if (format !== canonicalFormat || category !== canonicalCategory) {
    permanentRedirect(articlePath(article, article.categories?.slug, locale === "en" ? "en" : "pt"));
  }

  // Exactly one sub-brand logo per article, never more than one — a piece
  // can only really belong to one of these at a time. Format wins over the
  // category's flags: an opinion piece (Mea Sententia) keeps that identity
  // even if its category also happens to be flagged for one of the other two.
  const subBrandLogo =
    article.format === "opiniao"
      ? { url: MEA_SENTENTIA_LOGO_URL, alt: "Mea Sententia", height: "2.75rem", padding: "0.375rem 0.75rem" }
      : categoryRow?.is_ponto_de_replica
        ? { url: PONTO_DE_REPLICA_LOGO_URL, alt: "Ponto de Réplica", height: "2.75rem", padding: "0.375rem 0.75rem" }
        : categoryRow?.is_people_growth
          ? { url: PEOPLE_GROWTH_LOGO_URL, alt: "People & Growth", height: "2.25rem", padding: "0.5rem 0.875rem" }
          : null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";
  const canonicalPath = articlePath(article, article.categories?.slug, "pt");
  const aiText = aiDisclosureText(article.ai_usage, locale);
  const aiDisclosure = aiText
    ? { title: locale === "en" ? "Declaration on the use of artificial intelligence" : "Declaração sobre o uso de inteligência artificial", text: aiText }
    : null;

  const datePublished = article.published_at ?? article.created_at;
  const dateModifiedCandidate = article.updated_at ?? datePublished;
  // updated_at is often the timestamp of the last edit BEFORE publication
  // (never bumped again after publish), which made dateModified come out
  // earlier than datePublished on every recently-published article —
  // clamping to whichever is later keeps the schema internally consistent
  // without needing to touch how updated_at itself is maintained.
  const dateModified = new Date(dateModifiedCandidate) < new Date(datePublished) ? datePublished : dateModifiedCandidate;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": article.format === "opiniao" ? "OpinionNewsArticle" : "NewsArticle",
    headline: pickLocale(locale, article.title_pt, article.title_en),
    description: pickLocale(locale, article.excerpt_pt, article.excerpt_en) ?? undefined,
    image: article.cover_image ? [article.cover_image] : undefined,
    datePublished,
    dateModified,
    author: allColumnists.length > 0 ? allColumnists.map((a) => ({ "@type": "Person", name: a.name, url: `${siteUrl}/conteudo/colunista/${a.slug}` })) : undefined,
    publisher: {
      "@type": "Organization",
      name: "Festina",
      logo: { "@type": "ImageObject", url: logoUrl || `${siteUrl}/favicon.ico` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${siteUrl}${canonicalPath}` },
  };

  const breadcrumbItems = [
    { name: locale === "en" ? "Home" : "Início", item: localizedUrl("/", locale === "en" ? "en" : "pt") },
    ...(categoryRow
      ? [{ name: pickLocale(locale, categoryRow.name_pt, categoryRow.name_en), item: localizedUrl("/conteudo/categoria/[slug]", locale === "en" ? "en" : "pt", { slug: categoryRow.slug }) }]
      : []),
    { name: pickLocale(locale, article.title_pt, article.title_en), item: `${siteUrl}${articlePath(article, article.categories?.slug, locale === "en" ? "en" : "pt")}` },
  ];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.name,
      item: b.item,
    })),
  };

  return (
    <>
      <HideSideRails />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbSchema) }}
      />
      <ReadingProgress />

      {/* Header */}
      <section
        className="article-hero"
        style={{
          background: "linear-gradient(135deg, #0d1b2a 0%, #1a1f3e 100%)",
          paddingTop: "6rem",
          paddingBottom: "4rem",
          color: "white",
        }}
      >
        {/* Phones already get the navbar offset from the layout, so the hero
            doesn't need its own large top gap there. */}
        <style>{`
          @media (max-width: 768px) {
            .article-hero { padding-top: 1.5rem !important; padding-bottom: 2.5rem !important; }
            .article-body-section { padding-top: 1.5rem !important; }
          }
        `}</style>
        <div className="container-xl" style={{ maxWidth: "800px" }}>
          <Link
            href="/conteudo"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.375rem",
              color: "rgba(255,255,255,0.5)",
              fontSize: "0.875rem",
              marginBottom: "1.5rem",
              fontWeight: 500,
            }}
          >
            <ArrowLeft size={16} /> {tNav("newsletter")}
          </Link>

          {subBrandLogo && (
            <div style={{ marginBottom: "1rem" }}>
              {/* All three logos read poorly straight on the hero's dark
                  gradient (People & Growth is navy-on-white; the other two
                  are metallic tones with too little contrast against navy
                  too) — a white card behind each fixes it. */}
              <div style={{ display: "inline-block", backgroundColor: "white", borderRadius: "0.5rem", padding: subBrandLogo.padding }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={subBrandLogo.url} alt={subBrandLogo.alt} style={{ height: subBrandLogo.height, width: "auto", objectFit: "contain", display: "block" }} />
              </div>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
            <FormatTag format={article.format} locale={locale} />
            {categoryRow && (
              <span
                style={{
                  display: "inline-block",
                  backgroundColor: categoryRow.color ?? "#315E9C",
                  color: readableTextOn(categoryRow.color ?? "#315E9C"),
                  padding: "0.25rem 0.875rem",
                  borderRadius: "9999px",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                }}
              >
                {pickLocale(locale, categoryRow.name_pt, categoryRow.name_en)}
              </span>
            )}
          </div>

          <h1
            style={{
              fontSize: "clamp(1.75rem, 5vw, 3rem)",
              fontWeight: 800,
              lineHeight: 1.15,
              marginBottom: "1.5rem",
            }}
          >
            {pickLocale(locale, article.title_pt, article.title_en)}
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", flexWrap: "wrap" }}>
            {article.published_at && (
              <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                <Calendar size={14} /> {new Date(article.published_at).toLocaleDateString(locale === "en" ? "en-US" : "pt-BR", { day: "2-digit", month: "short", year: "numeric" })}
              </span>
            )}
            {article.read_time && (
              <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                <Clock size={14} /> {article.read_time} {tc("minutes")}
              </span>
            )}
            {allColumnists.length > 0 && <span>{tc("by")} {joinColumnistNames(allColumnists.map((a) => a.name), locale)}</span>}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding article-body-section" style={{ backgroundColor: "var(--site-bg)" }}>
        <div
          className="container-xl article-detail-grid"
          style={{
            maxWidth: "1100px",
            display: "grid",
            gridTemplateColumns: "1fr 300px",
            gap: "4rem",
            alignItems: "start",
          }}
        >
          {/* Article body */}
          <article>
            {allColumnists.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1.75rem",
                  flexWrap: "wrap",
                  padding: "1rem 0",
                  marginBottom: "1.75rem",
                  borderTop: "1px solid var(--site-border)",
                  borderBottom: "1px solid var(--site-border)",
                }}
              >
                {allColumnists.map((a) => (
                  <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div
                      style={{
                        width: "2.75rem",
                        height: "2.75rem",
                        borderRadius: "50%",
                        flexShrink: 0,
                        background: a.photo_url ? `url("${a.photo_url}") center/cover` : "linear-gradient(135deg, #315E9C, #C89A4A)",
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 800, color: "var(--site-text)", fontSize: "0.9375rem" }}>{a.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                        {isColumnistPubliclyVisible(a) && (
                          <Link
                            href={{ pathname: "/sobre/[slug]", params: { slug: a.slug } }}
                            style={{ display: "inline-flex", alignItems: "center", gap: "0.125rem", color: "#315E9C", fontWeight: 700, fontSize: "0.8125rem", textDecoration: "none" }}
                          >
                            {aboutColumnistLabel(a.gender, locale)} <ChevronRight size={14} />
                          </Link>
                        )}
                        {a.linkedin_url && (
                          <a href={a.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" style={{ color: "var(--site-text)" }}>
                            <Linkedin size={15} />
                          </a>
                        )}
                        {a.instagram_url && (
                          <a href={a.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{ color: "var(--site-text)" }}>
                            <Instagram size={15} />
                          </a>
                        )}
                        {a.whatsapp_url && (
                          <a href={a.whatsapp_url} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" style={{ color: "var(--site-text)" }}>
                            <WhatsAppIcon size={15} />
                          </a>
                        )}
                        {a.website_url && (
                          <a href={a.website_url} target="_blank" rel="noopener noreferrer" aria-label="Site" style={{ color: "var(--site-text)" }}>
                            <Globe size={15} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <ShareButtons title={pickLocale(locale, article.title_pt, article.title_en)} authorName={allColumnists[0]?.name} compact />

            <ArticleBody
              title={pickLocale(locale, article.title_pt, article.title_en)}
              summary={pickLocale(locale, article.summary_pt, article.summary_en)}
              speechText={stripMarkdownLite(pickLocale(locale, article.content_pt, article.content_en))}
              bodyHtml={renderMarkdownLite(pickLocale(locale, article.content_pt, article.content_en), { anchorHeadings: true })}
              coverImage={article.cover_image}
              coverImageCaption={article.cover_image_caption}
              coverImageCredit={article.cover_image_credit}
              videoEmbedUrl={article.video_url ? toYouTubeEmbedUrl(article.video_url) : null}
              sources={article.sources}
              aiDisclosure={aiDisclosure}
              locale={locale}
            />

            <ShareButtons title={pickLocale(locale, article.title_pt, article.title_en)} authorName={allColumnists[0]?.name} />

            {/* Comments — right after the content/AI disclosure/share row,
                ahead of the WhatsApp CTA, ad, columnist bio and related
                articles that used to sit between them and push this down to
                the very bottom of the page. */}
            <div style={{ marginTop: "3rem", paddingTop: "1.5rem", borderTop: "2px solid #315E9C" }}>
              <h2 style={{ fontWeight: 800, fontSize: "1.375rem", color: "var(--site-text)", marginBottom: "0.75rem" }}>
                {comments.length} {locale === "en" ? `comment${comments.length === 1 ? "" : "s"}` : `comentário${comments.length === 1 ? "" : "s"}`}
              </h2>
              <p style={{ color: "var(--site-muted)", fontSize: "0.8125rem", lineHeight: 1.6, marginBottom: "2rem" }}>
                {locale === "en" ? (
                  <>
                    The columnist of the message, not Festina, is responsible for the comment. Read the{" "}
                    <Link href="/comentarios" style={{ color: "#315E9C", fontWeight: 600, textDecoration: "underline" }}>
                      Comment Guidelines
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    O autor da mensagem, e não o Grupo Festina, é o responsável pelo comentário. Leia as{" "}
                    <Link href="/comentarios" style={{ color: "#315E9C", fontWeight: 600, textDecoration: "underline" }}>
                      Regras de Uso dos Comentários
                    </Link>
                    .
                  </>
                )}
              </p>

              <Comments articleId={article.id} comments={comments} />
            </div>

            <WhatsAppChannelArticleCTA />

            <div style={{ marginTop: "2rem" }}>
              <AdBanner slotKey="article-instream" articleId={article.id} />
            </div>

            {/* Columnist */}
            {columnist && isColumnistPubliclyVisible(columnist) && (
              <Link
                href={{ pathname: "/sobre/[slug]", params: { slug: columnist.slug } }}
                className="hover-card"
                style={{
                  marginTop: "2.5rem",
                  padding: "1.75rem",
                  backgroundColor: "var(--site-surface-alt)",
                  borderRadius: "1rem",
                  display: "flex",
                  gap: "1.25rem",
                  alignItems: "flex-start",
                  textDecoration: "none",
                }}
              >
                <div
                  style={{
                    width: "4rem",
                    height: "4rem",
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: columnist.photo_url ? `url("${columnist.photo_url}") center/cover` : "linear-gradient(135deg, #315E9C, #C89A4A)",
                  }}
                />
                <div>
                  <div style={{ fontWeight: 800, color: "var(--site-text)", fontSize: "1rem", marginBottom: "0.25rem" }}>
                    {columnist.name}
                  </div>
                  {columnist.role_pt && (
                    <div style={{ color: "#315E9C", fontWeight: 600, fontSize: "0.875rem", marginBottom: "0.5rem" }}>
                      {pickLocale(locale, columnist.role_pt, columnist.role_en)}
                    </div>
                  )}
                  {columnist.bio_pt && (
                    <p style={{ color: "var(--site-muted)", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "0.625rem", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {pickLocale(locale, columnist.bio_pt, columnist.bio_en)}
                    </p>
                  )}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.125rem", color: "#315E9C", fontWeight: 700, fontSize: "0.8125rem" }}>
                    {aboutColumnistLabel(columnist.gender, locale)} <ChevronRight size={14} />
                  </span>
                </div>
              </Link>
            )}

            {/* Related articles */}
            {related.length > 0 && (
              <div style={{ marginTop: "3rem" }}>
                <h2 style={{ fontWeight: 800, fontSize: "1.125rem", color: "var(--site-text)", marginBottom: "1.25rem" }}>
                  {locale === "en" ? "Read also" : "Leia também"}
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: "1.25rem" }}>
                  {related.map((r) => (
                    <Link
                      key={r.id}
                      href={articleHref(r, r.categories?.slug)}
                      className="hover-card"
                      style={{ display: "block", textDecoration: "none" }}
                    >
                      <div
                        style={{
                          height: "110px",
                          borderRadius: "0.5rem",
                          marginBottom: "0.625rem",
                          background: r.cover_image ? `url("${r.cover_image}") center/cover` : "linear-gradient(135deg, #0d1b2a, #1a1f3e)",
                        }}
                      />
                      <div style={{ marginBottom: "0.375rem" }}>
                        <FormatTag format={r.format} locale={locale} />
                      </div>
                      <h3 style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--site-text)", lineHeight: 1.4 }}>
                        {pickLocale(locale, r.title_pt, r.title_en)}
                      </h3>
                      {r.columnist_id && columnistById.get(r.columnist_id) && (
                        <span style={{ display: "block", marginTop: "0.375rem", fontSize: "0.75rem", color: "var(--site-faint)" }}>
                          {tc("by")} {columnistById.get(r.columnist_id)!.name}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Sidebar */}
          {/* top: 7rem, not 5rem — the fixed site navbar (ticker + nav row,
              Navbar.tsx) is ~6.43rem tall; 5rem left the sidebar's sticky
              content sliding in partly behind it. Matches the same 7rem
              used for this exact reason on the institutional pages'
              sticky TOC (InstitutionalToc.tsx). */}
          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem", position: "sticky", top: "7rem" }}>
            {articleChapters.length > 1 && (
              <ArticleToc headings={articleChapters} label={locale === "en" ? "In this article" : "Nesta matéria"} />
            )}

            <div
              style={{
                background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)",
                borderRadius: "1rem",
                padding: "1.75rem",
                color: "white",
              }}
            >
              <h3 style={{ fontWeight: 800, fontSize: "1rem", marginBottom: "0.5rem" }}>
                {locale === "en" ? "✍️ Liked the article?" : "✍️ Gostou do artigo?"}
              </h3>
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "1.25rem" }}>
                {locale === "en"
                  ? "Subscribe to Mea Sententia and get perspectives like this every week."
                  : "Assine a Mea Sententia e receba perspectivas como essa toda semana."}
              </p>
              <NewsletterForm compact />
            </div>

            <div
              style={{
                backgroundColor: "var(--site-surface-alt)",
                borderRadius: "1rem",
                padding: "1.5rem",
              }}
            >
              <h3 style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--site-text)", marginBottom: "1rem" }}>
                {locale === "en" ? "Need consulting?" : "Precisa de consultoria?"}
              </h3>
              <p style={{ color: "var(--site-muted)", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "1rem" }}>
                {locale === "en"
                  ? "We help businesses grow with Marketing, Growth and AI."
                  : "Ajudamos empresas a crescerem com Marketing, Growth e IA."}
              </p>
              <Link
                href="/contato"
                style={{
                  display: "block",
                  textAlign: "center",
                  backgroundColor: "#315E9C",
                  color: "white",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.625rem",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                }}
              >
                {locale === "en" ? "Schedule a call" : "Agendar conversa"}
              </Link>
            </div>

            <MostRead excludeId={article.id} />

            <AdBanner slotKey="article-sidebar" articleId={article.id} />
          </aside>
        </div>

        <style>{`
          @media (max-width: 900px) {
            .article-detail-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </section>
    </>
  );
}
