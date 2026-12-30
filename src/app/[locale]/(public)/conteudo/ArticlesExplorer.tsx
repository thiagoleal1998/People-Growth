"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Search, ChevronRight } from "lucide-react";
import { NewsletterForm } from "@/components/NewsletterForm";
import { FormatTag } from "@/components/FormatTag";
import { PeopleGrowthBadge } from "@/components/PeopleGrowthBadge";
import { PontoDeReplicaBadge } from "@/components/PontoDeReplicaBadge";
import { articleHref } from "@/lib/article-url";
import { pickLocale } from "@/lib/locale-content";
import { readableTextOn } from "@/lib/color-contrast";
import type { Article, Category, Tag, Columnist } from "@/types/database.types";

function matches(article: Article, query: string) {
  const q = query.toLowerCase();
  return (
    article.title_pt.toLowerCase().includes(q) ||
    (article.excerpt_pt ?? "").toLowerCase().includes(q) ||
    (article.title_en ?? "").toLowerCase().includes(q) ||
    (article.excerpt_en ?? "").toLowerCase().includes(q)
  );
}

function ArticleRow({ article, category, columnist }: { article: Article; category: Category | undefined; columnist: Columnist | undefined }) {
  const locale = useLocale();
  const t = useTranslations("common");
  return (
    <Link
      href={articleHref(article, category?.slug)}
      style={{ display: "block", textDecoration: "none" }}
      className="hover-card"
    >
      <article
        style={{
          backgroundColor: "var(--site-card)",
          borderRadius: "1rem",
          padding: "1.5rem",
          border: "1px solid var(--site-border)",
          display: "flex",
          gap: "1.25rem",
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            width: "5rem",
            height: "5rem",
            flexShrink: 0,
            borderRadius: "0.75rem",
            background: article.cover_image
              ? `url("${article.cover_image}") center/cover`
              : "linear-gradient(135deg, #0d1b2a, #1a1f3e)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {category && !article.cover_image && (
            <span
              style={{
                backgroundColor: category.color ?? "#315E9C",
                color: readableTextOn(category.color ?? "#315E9C"),
                padding: "0.2rem 0.5rem",
                borderRadius: "0.25rem",
                fontSize: "0.625rem",
                fontWeight: 700,
              }}
            >
              {pickLocale(locale, category.name_pt, category.name_en).toUpperCase()}
            </span>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ marginBottom: "0.375rem" }}>
            <FormatTag format={article.format} locale={locale} />
            {category?.is_people_growth && <PeopleGrowthBadge />}
            {category?.is_ponto_de_replica && <PontoDeReplicaBadge />}
          </div>
          <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--site-text)", lineHeight: 1.4, marginBottom: "0.375rem" }}>
            {pickLocale(locale, article.title_pt, article.title_en)}
          </h3>
          {article.excerpt_pt && (
            <p style={{ fontSize: "0.875rem", color: "var(--site-muted)", lineHeight: 1.6, marginBottom: "0.625rem" }}>
              {pickLocale(locale, article.excerpt_pt, article.excerpt_en)}
            </p>
          )}
          <span style={{ fontSize: "0.8125rem", color: "var(--site-faint)" }}>
            {columnist && <>{t("by")} {columnist.name} · </>}
            {/* This is a Client Component — Next.js server-renders it once
                for the initial HTML, then hydrates it in the browser.
                toLocaleDateString() with no timeZone falls back to the
                runtime's own timezone: UTC on the server, whatever the
                visitor's local one is in the browser. For an article
                published near a UTC day boundary, that flips the calendar
                day between the two renders — a real hydration mismatch
                (confirmed live: server said "04 de set.", the same
                visitor's browser said "03 de set."). Pinning the timezone
                keeps both renders identical regardless of where either runs. */}
            {article.published_at && new Date(article.published_at).toLocaleDateString(locale === "en" ? "en-US" : "pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" })}
            {article.read_time ? ` · ${article.read_time} min` : ""}
          </span>
        </div>
      </article>
    </Link>
  );
}

export function ArticlesExplorer({
  articles,
  categories,
  categoriesWithArticles,
  tags,
  columnists,
  mostRead,
  searchPlaceholder,
  noResultsText,
  tagsLabel,
  categoriesLabel,
}: {
  articles: Article[];
  categories: Category[];
  categoriesWithArticles: Category[];
  tags: Tag[];
  columnists: Columnist[];
  mostRead: Article[];
  searchPlaceholder: string;
  noResultsText: string;
  tagsLabel: string;
  categoriesLabel: string;
}) {
  const locale = useLocale();
  const t = useTranslations("newsletter");
  const tc = useTranslations("common");
  const [query, setQuery] = useState("");
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const columnistById = useMemo(() => new Map(columnists.map((a) => [a.id, a])), [columnists]);
  const [featured, ...rest] = articles;
  const featuredColumnist = featured?.columnist_id ? columnistById.get(featured.columnist_id) : undefined;

  const results = useMemo(() => {
    if (!query.trim()) return null;
    return articles.filter((a) => matches(a, query));
  }, [query, articles]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "3rem", alignItems: "start" }} className="conteudo-grid">
      {/* Articles */}
      <div>
        {results ? (
          <>
            <h2 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "var(--site-muted)", marginBottom: "1.25rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {results.length} {results.length === 1 ? t("resultsForOne") : t("resultsForMany")} &ldquo;{query}&rdquo;
            </h2>
            {results.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--site-faint)" }}>{noResultsText}</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {results.map((article) => (
                  <ArticleRow key={article.id} article={article} category={article.category_id ? categoryById.get(article.category_id) : undefined} columnist={article.columnist_id ? columnistById.get(article.columnist_id) : undefined} />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Featured */}
            {featured && (
              <div style={{ marginBottom: "2.5rem" }}>
                <h2 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "var(--site-muted)", marginBottom: "1.25rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {t("featured")}
                </h2>
                <Link
                  href={articleHref(featured, featured.category_id ? categoryById.get(featured.category_id)?.slug : undefined)}
                  style={{ display: "block", textDecoration: "none" }}
                  className="hover-card"
                >
                  <article
                    style={{
                      backgroundColor: "var(--site-card)",
                      borderRadius: "1.25rem",
                      overflow: "hidden",
                      border: "1px solid var(--site-border)",
                      boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    }}
                  >
                    <div
                      style={{
                        height: "280px",
                        background: featured.cover_image
                          ? `url("${featured.cover_image}") center/cover`
                          : "linear-gradient(135deg, #0d1b2a, #1a1f3e)",
                        position: "relative",
                      }}
                    >
                      {(() => {
                        const cat = featured.category_id ? categoryById.get(featured.category_id) : null;
                        return cat ? (
                          <span
                            style={{
                              position: "absolute",
                              top: "1rem",
                              left: "1rem",
                              backgroundColor: cat.color ?? "#315E9C",
                              color: readableTextOn(cat.color ?? "#315E9C"),
                              padding: "0.4rem 1rem",
                              borderRadius: "9999px",
                              fontSize: "0.875rem",
                              fontWeight: 700,
                              boxShadow: "0 2px 10px rgba(0,0,0,0.35)",
                            }}
                          >
                            {pickLocale(locale, cat.name_pt, cat.name_en)}
                          </span>
                        ) : null;
                      })()}
                    </div>
                    <div style={{ padding: "2rem" }}>
                      <div style={{ marginBottom: "0.75rem" }}>
                        <FormatTag format={featured.format} locale={locale} />
                        {featured.category_id && categoryById.get(featured.category_id)?.is_people_growth && <PeopleGrowthBadge />}
                        {featured.category_id && categoryById.get(featured.category_id)?.is_ponto_de_replica && <PontoDeReplicaBadge />}
                      </div>
                      <h3 style={{ fontSize: "1.375rem", fontWeight: 800, color: "var(--site-text)", lineHeight: 1.3, marginBottom: "0.875rem" }}>
                        {pickLocale(locale, featured.title_pt, featured.title_en)}
                      </h3>
                      {featured.excerpt_pt && (
                        <p style={{ color: "var(--site-muted)", lineHeight: 1.7, marginBottom: "1.25rem" }}>
                          {pickLocale(locale, featured.excerpt_pt, featured.excerpt_en)}
                        </p>
                      )}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ fontSize: "0.875rem", color: "var(--site-faint)" }}>
                          {featuredColumnist && <>{tc("by")} {featuredColumnist.name} · </>}
                          {/* timeZone pinned for the same hydration-mismatch reason as ArticleRow above */}
                          {featured.published_at && new Date(featured.published_at).toLocaleDateString(locale === "en" ? "en-US" : "pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" })}
                          {featured.read_time ? ` · ${featured.read_time} ${tc("minutes")}` : ""}
                        </span>
                        <span style={{ color: "#315E9C", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          {t("readMore")} <ChevronRight size={16} />
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              </div>
            )}

            {/* Rest */}
            {rest.length > 0 && (
              <>
                <h2 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "var(--site-muted)", marginBottom: "1.25rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {t("allArticles")}
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                  {rest.map((article) => (
                    <ArticleRow key={article.id} article={article} category={article.category_id ? categoryById.get(article.category_id) : undefined} columnist={article.columnist_id ? columnistById.get(article.columnist_id) : undefined} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Sidebar */}
      <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Search */}
        <div
          style={{
            backgroundColor: "var(--site-card)",
            borderRadius: "1rem",
            padding: "1.25rem",
            border: "1px solid var(--site-border)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.625rem",
              backgroundColor: "var(--site-surface-alt)",
              borderRadius: "0.625rem",
              padding: "0.625rem 1rem",
            }}
          >
            <Search size={16} color="var(--site-faint)" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="site-input-focus-ring"
              style={{
                border: "none",
                background: "none",
                outline: "none",
                fontSize: "0.875rem",
                color: "var(--site-text)",
                width: "100%",
                borderRadius: "0.375rem",
              }}
            />
          </div>
        </div>

        {/* Categories */}
        {categoriesWithArticles.length > 0 && (
          <div
            style={{
              backgroundColor: "var(--site-card)",
              borderRadius: "1rem",
              padding: "1.5rem",
              border: "1px solid var(--site-border)",
            }}
          >
            <h3 style={{ fontWeight: 700, color: "var(--site-text)", marginBottom: "1rem", fontSize: "0.9375rem" }}>
              {categoriesLabel}
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {/* The site's own blue, not each category's stored colour — a calmer,
                  more institutional look than a chip per hue. */}
              {categoriesWithArticles.map((category) => (
                <Link
                  key={category.id}
                  href={{ pathname: "/conteudo/categoria/[slug]", params: { slug: category.slug } }}
                  style={{
                    backgroundColor: "rgba(49, 94, 156,0.1)",
                    color: "#315E9C",
                    padding: "0.3rem 0.75rem",
                    borderRadius: "9999px",
                    fontSize: "0.8125rem",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  {pickLocale(locale, category.name_pt, category.name_en)}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Most read */}
        {mostRead.length > 0 && (
          <div
            style={{
              backgroundColor: "var(--site-card)",
              borderRadius: "1rem",
              padding: "1.5rem",
              border: "1px solid var(--site-border)",
            }}
          >
            <h3 style={{ fontWeight: 700, color: "var(--site-text)", marginBottom: "1rem", fontSize: "0.9375rem" }}>
              {t("mostRead")}
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {mostRead.map((article, i) => (
                <Link
                  key={article.id}
                  href={articleHref(article, article.category_id ? categoryById.get(article.category_id)?.slug : undefined)}
                  style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", textDecoration: "none" }}
                >
                  <span style={{ fontWeight: 800, fontSize: "1.125rem", color: "var(--site-faint)", lineHeight: 1.3 }}>{i + 1}</span>
                  <span style={{ fontSize: "0.875rem", color: "var(--site-text)", fontWeight: 600, lineHeight: 1.4 }}>{pickLocale(locale, article.title_pt, article.title_en)}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div
            style={{
              backgroundColor: "var(--site-card)",
              borderRadius: "1rem",
              padding: "1.5rem",
              border: "1px solid var(--site-border)",
            }}
          >
            <h3 style={{ fontWeight: 700, color: "var(--site-text)", marginBottom: "1rem", fontSize: "0.9375rem" }}>
              {tagsLabel}
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {tags.map((tag) => (
                <span
                  key={tag.id}
                  style={{
                    backgroundColor: "var(--site-surface-alt)",
                    color: "var(--site-text-secondary)",
                    padding: "0.3rem 0.75rem",
                    borderRadius: "9999px",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                  }}
                >
                  {pickLocale(locale, tag.name_pt, tag.name_en)}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Subscribe CTA */}
        <div
          style={{
            background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)",
            borderRadius: "1rem",
            padding: "1.5rem",
            color: "white",
          }}
        >
          <h3 style={{ fontWeight: 800, fontSize: "1rem", marginBottom: "0.5rem" }}>
            {t("subscribeCtaTitle")}
          </h3>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "1rem" }}>
            {t("subscribeCtaSubtitle")}
          </p>
          <NewsletterForm compact />
        </div>
      </aside>
    </div>
  );
}
