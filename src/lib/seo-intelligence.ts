// Festina SEO Intelligence (Fase 1) — varre as URLs do próprio sitemap.xml
// e reporta problemas técnicos de SEO, sem depender de nenhuma lib externa
// de parsing HTML (regex simples bastam para checar presença de tags no
// <head> e validade do JSON-LD). Ver PROPOSTA_SEO_INTELLIGENCE.md.

import { getPagePositionChanges } from "@/lib/search-console";

export type SeoIssueType =
  | "broken_link"
  | "missing_canonical"
  | "missing_hreflang"
  | "missing_structured_data"
  | "invalid_json_ld"
  | "low_contrast"
  | "missing_h1"
  | "multiple_h1"
  | "heading_level_skip"
  | "search_console_decline";
export type SeoIssueSeverity = "high" | "medium" | "low";
export type SeoIssue = { pageUrl: string; issueType: SeoIssueType; severity: SeoIssueSeverity; description: string };

// A sample cap, not the full site — keeps a single run bounded in duration
// regardless of how large the sitemap grows (see "Riscos" in the proposta).
const MAX_PAGES = 250;
const CONCURRENCY = 8;

const CANONICAL_RE = /<link[^>]+rel=["']canonical["'][^>]*>/i;
const HREFLANG_RE = /<link[^>]+rel=["']alternate["'][^>]+hreflang=["'][^"']+["'][^>]*>/i;
const JSONLD_RE = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
const HEADING_RE = /<h([1-6])\b/gi;

async function fetchSitemapUrls(baseUrl: string): Promise<string[]> {
  const res = await fetch(`${baseUrl}/sitemap.xml`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Não foi possível buscar o sitemap (status ${res.status}).`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return urls.slice(0, MAX_PAGES);
}

// Reuses the same per-page HTML fetch the other checks already pay for —
// no extra requests, just another pass over text already in hand. Flags
// zero/duplicate <h1> and the first level-skip found (one mention per page
// is enough; a page with several skips doesn't need one row per skip).
function checkHeadingHierarchy(pageUrl: string, html: string): SeoIssue[] {
  const issues: SeoIssue[] = [];
  const levels = [...html.matchAll(HEADING_RE)].map((m) => Number(m[1]));
  const h1Count = levels.filter((l) => l === 1).length;
  if (h1Count === 0) {
    issues.push({ pageUrl, issueType: "missing_h1", severity: "medium", description: "Nenhuma tag <h1> encontrada na página." });
  } else if (h1Count > 1) {
    issues.push({ pageUrl, issueType: "multiple_h1", severity: "medium", description: `${h1Count} tags <h1> encontradas na página — deveria haver só uma.` });
  }
  let maxSeen = 0;
  for (const level of levels) {
    if (maxSeen > 0 && level > maxSeen + 1) {
      issues.push({ pageUrl, issueType: "heading_level_skip", severity: "low", description: `Salto de nível de heading: de H${maxSeen} direto para H${level}.` });
      break;
    }
    if (level > maxSeen) maxSeen = level;
  }
  return issues;
}

function checkPageHtml(pageUrl: string, html: string): SeoIssue[] {
  const issues: SeoIssue[] = [];
  if (!CANONICAL_RE.test(html)) {
    issues.push({ pageUrl, issueType: "missing_canonical", severity: "medium", description: 'Nenhuma tag <link rel="canonical"> encontrada.' });
  }
  if (!HREFLANG_RE.test(html)) {
    issues.push({ pageUrl, issueType: "missing_hreflang", severity: "medium", description: 'Nenhuma tag <link rel="alternate" hreflang="..."> encontrada.' });
  }
  const jsonLdBlocks = [...html.matchAll(JSONLD_RE)].map((m) => m[1]);
  if (jsonLdBlocks.length === 0) {
    issues.push({ pageUrl, issueType: "missing_structured_data", severity: "low", description: 'Nenhum bloco <script type="application/ld+json"> encontrado.' });
  } else {
    for (const block of jsonLdBlocks) {
      try {
        JSON.parse(block);
      } catch {
        issues.push({ pageUrl, issueType: "invalid_json_ld", severity: "high", description: "Um bloco de dados estruturados (JSON-LD) não é um JSON válido." });
      }
    }
  }
  issues.push(...checkHeadingHierarchy(pageUrl, html));
  return issues;
}

async function checkPage(pageUrl: string): Promise<SeoIssue[]> {
  try {
    const res = await fetch(pageUrl, { cache: "no-store" });
    if (!res.ok) {
      return [{ pageUrl, issueType: "broken_link", severity: "high", description: `Página retornou status ${res.status}.` }];
    }
    return checkPageHtml(pageUrl, await res.text());
  } catch (err) {
    return [{ pageUrl, issueType: "broken_link", severity: "high", description: `Falha ao buscar a página: ${err instanceof Error ? err.message : String(err)}` }];
  }
}

export async function runSeoIntelligenceCrawl(baseUrl: string): Promise<{ pagesChecked: number; issues: SeoIssue[] }> {
  const urls = await fetchSitemapUrls(baseUrl);
  const issues: SeoIssue[] = [];
  let nextIndex = 0;
  async function worker() {
    while (nextIndex < urls.length) {
      const url = urls[nextIndex++];
      issues.push(...(await checkPage(url)));
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, urls.length) }, worker));
  issues.push(...(await checkDesignSystemContrast(baseUrl)));
  return { pagesChecked: urls.length, issues };
}

// WCAG 2.x relative-luminance contrast formula — same math used to fix
// --site-faint earlier in this audit (see globals.css). Lives here, not
// duplicated as a hand-synced manifest, because it reads the *actual*
// deployed CSS (via the stylesheet <link> the homepage already ships) —
// a hardcoded copy of the hex values would silently stop catching the
// exact regression this check exists for (someone changing a --site-*
// variable without noticing it dropped below the floor).
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(hexA: string, hexB: string): number {
  const lA = relativeLuminance(hexToRgb(hexA));
  const lB = relativeLuminance(hexToRgb(hexB));
  const [lighter, darker] = lA > lB ? [lA, lB] : [lB, lA];
  return (lighter + 0.05) / (darker + 0.05);
}

// Pairs that matter semantically (which role renders as text, over which
// surface) — not every --site-* combination, just the ones actual
// components use. --site-faint is checked against the 3:1 large-text/UI
// floor it was deliberately tuned for (see globals.css), not the stricter
// 4.5:1 normal-text threshold the others need.
const CONTRAST_PAIRS: { fg: string; bg: string; minRatio: number; severity: SeoIssueSeverity; label: string }[] = [
  { fg: "text", bg: "bg", minRatio: 4.5, severity: "high", label: "--site-text sobre --site-bg" },
  { fg: "text", bg: "card", minRatio: 4.5, severity: "high", label: "--site-text sobre --site-card" },
  { fg: "text-secondary", bg: "bg", minRatio: 4.5, severity: "high", label: "--site-text-secondary sobre --site-bg" },
  { fg: "text-secondary", bg: "surface-alt", minRatio: 4.5, severity: "high", label: "--site-text-secondary sobre --site-surface-alt" },
  { fg: "muted", bg: "bg", minRatio: 4.5, severity: "high", label: "--site-muted sobre --site-bg" },
  { fg: "muted", bg: "surface-alt", minRatio: 4.5, severity: "high", label: "--site-muted sobre --site-surface-alt" },
  { fg: "faint", bg: "bg", minRatio: 3.0, severity: "medium", label: "--site-faint sobre --site-bg" },
  { fg: "faint", bg: "surface-alt", minRatio: 3.0, severity: "medium", label: "--site-faint sobre --site-surface-alt" },
];

const SITE_VAR_NAMES = ["bg", "surface-alt", "card", "text", "text-secondary", "muted", "faint"];

function extractSiteVars(cssText: string, blockRe: RegExp): Record<string, string> | null {
  const blocks = [...cssText.matchAll(blockRe)].map((m) => m[1]);
  const block = blocks.find((b) => b.includes("--site-bg"));
  if (!block) return null;
  const vars: Record<string, string> = {};
  for (const name of SITE_VAR_NAMES) {
    const match = new RegExp(`--site-${name}:\\s*(#[0-9a-fA-F]{3,8})`).exec(block);
    if (match) vars[name] = match[1];
  }
  return vars;
}

// Public-site scope only, matching this audit's established boundary (the
// admin/colunista panels, with their own --admin-* variables, were never
// part of the WCAG pass this session). Best-effort: any fetch failure just
// skips the check for that run rather than failing it.
async function checkDesignSystemContrast(baseUrl: string): Promise<SeoIssue[]> {
  try {
    const res = await fetch(baseUrl, { cache: "no-store" });
    if (!res.ok) return [];
    const html = await res.text();
    const hrefs = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/gi)].map((m) => m[1]);
    let css = "";
    for (const href of hrefs) {
      const url = href.startsWith("http") ? href : new URL(href, baseUrl).toString();
      const cssRes = await fetch(url, { cache: "no-store" });
      if (cssRes.ok) css += await cssRes.text();
    }
    if (!css) return [];

    const issues: SeoIssue[] = [];
    const modes: { label: string; re: RegExp }[] = [
      { label: "modo claro", re: /:root\s*\{([^}]*)\}/g },
      { label: "modo escuro", re: /\[data-theme=.?dark.?\]\s*\{([^}]*)\}/g },
    ];
    for (const mode of modes) {
      const vars = extractSiteVars(css, mode.re);
      if (!vars) continue;
      for (const pair of CONTRAST_PAIRS) {
        const fgHex = vars[pair.fg];
        const bgHex = vars[pair.bg];
        if (!fgHex || !bgHex) continue;
        const ratio = contrastRatio(fgHex, bgHex);
        if (ratio < pair.minRatio) {
          issues.push({
            pageUrl: baseUrl,
            issueType: "low_contrast",
            severity: pair.severity,
            description: `Contraste insuficiente no ${mode.label}: ${pair.label} está em ${ratio.toFixed(2)}:1 (mínimo ${pair.minRatio}:1).`,
          });
        }
      }
    }
    return issues;
  } catch {
    return [];
  }
}

// Fase 3: wraps src/lib/search-console.ts's period-over-period comparison
// as SeoIssue rows. Silently returns no issues when Search Console isn't
// configured or the API call fails — this is a best-effort extra signal,
// not something that should ever fail the whole run.
export async function getSearchConsoleDeclineIssues(): Promise<SeoIssue[]> {
  const result = await getPagePositionChanges();
  if (result.status !== "ok") return [];
  return result.changes.map((change) => ({
    pageUrl: change.page,
    issueType: "search_console_decline",
    severity: "medium",
    description: `Posição média caiu de ${change.previousPosition.toFixed(1)} para ${change.currentPosition.toFixed(1)} e o CTR foi de ${(change.previousCtr * 100).toFixed(1)}% para ${(change.currentCtr * 100).toFixed(1)}% nos últimos 28 dias (Search Console).`,
  }));
}
