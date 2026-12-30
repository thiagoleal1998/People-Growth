// Festina SEO Intelligence (Fase 1) — varre as URLs do próprio sitemap.xml
// e reporta problemas técnicos de SEO, sem depender de nenhuma lib externa
// de parsing HTML (regex simples bastam para checar presença de tags no
// <head> e validade do JSON-LD). Ver PROPOSTA_SEO_INTELLIGENCE.md.

export type SeoIssueType = "broken_link" | "missing_canonical" | "missing_hreflang" | "missing_structured_data" | "invalid_json_ld";
export type SeoIssueSeverity = "high" | "medium" | "low";
export type SeoIssue = { pageUrl: string; issueType: SeoIssueType; severity: SeoIssueSeverity; description: string };

// A sample cap, not the full site — keeps a single run bounded in duration
// regardless of how large the sitemap grows (see "Riscos" in the proposta).
const MAX_PAGES = 250;
const CONCURRENCY = 8;

const CANONICAL_RE = /<link[^>]+rel=["']canonical["'][^>]*>/i;
const HREFLANG_RE = /<link[^>]+rel=["']alternate["'][^>]+hreflang=["'][^"']+["'][^>]*>/i;
const JSONLD_RE = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

async function fetchSitemapUrls(baseUrl: string): Promise<string[]> {
  const res = await fetch(`${baseUrl}/sitemap.xml`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Não foi possível buscar o sitemap (status ${res.status}).`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return urls.slice(0, MAX_PAGES);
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
  return { pagesChecked: urls.length, issues };
}
