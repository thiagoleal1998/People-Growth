"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Search, Copy, Check, Star, ArrowRight } from "lucide-react";
import { trackAiLabEvent } from "../track";
import { sendPromptToStudio } from "../prompt-studio-handoff";
import { loadFavoriteIds, toggleFavoriteId } from "./favorites";
import type { AiLabPrompt } from "@/types/database.types";

const inputStyle = {
  width: "100%",
  padding: "0.625rem 0.875rem",
  borderRadius: "0.625rem",
  border: "1px solid var(--site-border-strong)",
  fontSize: "0.875rem",
  color: "var(--site-text)",
  outline: "none",
  backgroundColor: "var(--site-card)",
  boxSizing: "border-box" as const,
};

export function BibliotecaPromptsTool() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("aiLab.tools.bibliotecaPrompts.ui");
  const tCat = useTranslations("aiLab.categories");
  const [prompts, setPrompts] = useState<AiLabPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setFavorites(loadFavoriteIds());
    fetch("/api/ai-lab/prompts")
      .then((r) => r.json())
      .then((json: { prompts: AiLabPrompt[] }) => setPrompts(json.prompts ?? []))
      .catch(() => setPrompts([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => Array.from(new Set(prompts.map((p) => p.category))).sort(), [prompts]);

  const filtered = prompts.filter((p) => {
    const title = locale === "en" ? (p.title_en ?? p.title_pt) : p.title_pt;
    const body = locale === "en" ? (p.body_en ?? p.body_pt) : p.body_pt;
    const matchesSearch =
      !search.trim() ||
      title.toLowerCase().includes(search.toLowerCase()) ||
      body.toLowerCase().includes(search.toLowerCase()) ||
      p.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = !category || p.category === category;
    const matchesFavorites = !favoritesOnly || favorites.includes(p.id);
    return matchesSearch && matchesCategory && matchesFavorites;
  });

  function handleToggleFavorite(id: string) {
    setFavorites(toggleFavoriteId(id));
  }

  async function handleCopy(prompt: AiLabPrompt) {
    const body = locale === "en" ? (prompt.body_en ?? prompt.body_pt) : prompt.body_pt;
    try {
      await navigator.clipboard.writeText(body);
      setCopiedId(prompt.id);
      trackAiLabEvent("biblioteca-de-prompts", "prompt_copied", locale);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard indisponível — segue sem copiar
    }
  }

  function handleUseInStudio(prompt: AiLabPrompt) {
    const body = locale === "en" ? (prompt.body_en ?? prompt.body_pt) : prompt.body_pt;
    sendPromptToStudio(body);
    router.push({ pathname: "/laboratorio-ia/[slug]", params: { slug: "prompt-studio" } });
  }

  return (
    <div>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
        <div style={{ position: "relative", flex: "1 1 240px" }}>
          <Search size={16} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--site-muted)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            style={{ ...inputStyle, paddingLeft: "2.25rem" }}
            className="site-input-focus-ring"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...inputStyle, flex: "0 1 200px" }} className="site-input-focus-ring">
          <option value="">{t("allCategories")}</option>
          {categories.map((c) => (
            <option key={c} value={c}>{tCat(c as Parameters<typeof tCat>[0])}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setFavoritesOnly((v) => !v)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.625rem 1rem",
            borderRadius: "0.625rem",
            border: "1px solid var(--site-border-strong)",
            backgroundColor: favoritesOnly ? "#315E9C" : "var(--site-card)",
            color: favoritesOnly ? "white" : "var(--site-text)",
            fontSize: "0.8125rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Star size={15} fill={favoritesOnly ? "white" : "none"} /> {t("favoritesOnly")}
        </button>
      </div>

      {loading ? (
        <p style={{ fontSize: "0.875rem", color: "var(--site-muted)" }}>{t("loading")}</p>
      ) : filtered.length === 0 ? (
        <p style={{ fontSize: "0.875rem", color: "var(--site-muted)" }}>{t("empty")}</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))", gap: "1.25rem" }}>
          {filtered.map((prompt) => {
            const title = locale === "en" ? (prompt.title_en ?? prompt.title_pt) : prompt.title_pt;
            const useCase = locale === "en" ? (prompt.use_case_en ?? prompt.use_case_pt) : prompt.use_case_pt;
            const isFavorite = favorites.includes(prompt.id);
            return (
              <div key={prompt.id} style={{ backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "1.5rem", display: "flex", flexDirection: "column", minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--site-text)" }}>{title}</h3>
                  <button type="button" onClick={() => handleToggleFavorite(prompt.id)} aria-label={t("favorite")} style={{ border: "none", background: "none", cursor: "pointer", color: isFavorite ? "#C89A4A" : "var(--site-muted)", flexShrink: 0 }}>
                    <Star size={18} fill={isFavorite ? "#C89A4A" : "none"} />
                  </button>
                </div>
                <span style={{ display: "inline-block", alignSelf: "flex-start", backgroundColor: "rgba(49, 94, 156,0.1)", color: "#315E9C", padding: "0.2rem 0.625rem", borderRadius: "0.375rem", fontSize: "0.75rem", fontWeight: 700, marginBottom: "0.75rem" }}>
                  {tCat(prompt.category as Parameters<typeof tCat>[0])}
                </span>
                {useCase && <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)", lineHeight: 1.6, marginBottom: "0.75rem" }}>{useCase}</p>}
                {prompt.tags.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginBottom: "1rem" }}>
                    {prompt.tags.map((tag) => (
                      <span key={tag} style={{ backgroundColor: "var(--site-surface-alt)", color: "var(--site-text-secondary)", padding: "0.15rem 0.5rem", borderRadius: "0.375rem", fontSize: "0.6875rem", fontWeight: 600 }}>{tag}</span>
                    ))}
                  </div>
                )}
                <div style={{ marginTop: "auto", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => handleCopy(prompt)}
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", backgroundColor: "#315E9C", color: "white", padding: "0.5rem 0.875rem", borderRadius: "0.5rem", fontSize: "0.8125rem", fontWeight: 700, border: "none", cursor: "pointer" }}
                  >
                    {copiedId === prompt.id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === prompt.id ? t("copied") : t("copy")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUseInStudio(prompt)}
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", backgroundColor: "transparent", color: "var(--site-text)", padding: "0.5rem 0.875rem", borderRadius: "0.5rem", fontSize: "0.8125rem", fontWeight: 700, border: "1px solid var(--site-border-strong)", cursor: "pointer" }}
                  >
                    {t("useInStudio")} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
