// Google PageSpeed Insights API — confirms real Core Web Vitals (lab data
// from the Lighthouse run the API performs server-side, plus CrUX field
// data when the page has enough real-world traffic for Google to report
// it) instead of relying on manual spot-checks at pagespeed.web.dev. Reads
// its key from an env var rather than a stored secret in the database,
// same reasoning as search-console.ts and any other third-party API key
// in this codebase.
//
// Needs one env var, set in Vercel/`.env.local`:
//   PAGESPEED_INSIGHTS_API_KEY — a Google Cloud API key with the
//     "PageSpeed Insights API" enabled (free, generous quota). Until it's
//     set this just reports itself as unconfigured instead of failing.

export type CoreWebVital = "lcp" | "cls" | "inp";

export type PageSpeedMetrics = {
  performanceScore: number | null; // 0-100 lab score, null if Lighthouse didn't return one
  lcpMs: number | null;
  cls: number | null;
  inpMs: number | null;
  fieldDataAvailable: boolean; // true when the numbers above came from CrUX (real users), false when they're lab-only (Lighthouse run, always available)
};

export type PageSpeedResult =
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | ({ status: "ok" } & PageSpeedMetrics);

const ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

type LighthouseApiResponse = {
  lighthouseResult?: {
    categories?: { performance?: { score?: number } };
    audits?: Record<string, { numericValue?: number }>;
  };
  loadingExperience?: {
    metrics?: Record<string, { percentile?: number }>;
  };
};

export async function getPageSpeedMetrics(url: string, strategy: "mobile" | "desktop" = "mobile"): Promise<PageSpeedResult> {
  const apiKey = process.env.PAGESPEED_INSIGHTS_API_KEY;
  if (!apiKey) return { status: "unconfigured" };

  const endpoint = `${ENDPOINT}?url=${encodeURIComponent(url)}&strategy=${strategy}&category=performance&key=${apiKey}`;

  try {
    const res = await fetch(endpoint, { cache: "no-store" });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`PageSpeed Insights respondeu ${res.status}: ${detail.slice(0, 200)}`);
    }
    const data = (await res.json()) as LighthouseApiResponse;

    // CrUX field data (real production users) wins whenever it exists —
    // it's exactly the "número real de produção" this check exists to
    // confirm. Falls back to the Lighthouse lab run (always present) only
    // when the page doesn't have enough real traffic for Google to report
    // field data yet.
    const fieldMetrics = data.loadingExperience?.metrics;
    const fieldLcp = fieldMetrics?.LARGEST_CONTENTFUL_PAINT_MS?.percentile;
    const fieldCls = fieldMetrics?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile;
    const fieldInp = fieldMetrics?.INTERACTION_TO_NEXT_PAINT?.percentile;
    const fieldDataAvailable = fieldLcp !== undefined || fieldCls !== undefined || fieldInp !== undefined;

    const audits = data.lighthouseResult?.audits ?? {};
    const labLcp = audits["largest-contentful-paint"]?.numericValue ?? null;
    const labCls = audits["cumulative-layout-shift"]?.numericValue ?? null;

    const score = data.lighthouseResult?.categories?.performance?.score;

    return {
      status: "ok",
      performanceScore: typeof score === "number" ? Math.round(score * 100) : null,
      lcpMs: fieldLcp ?? labLcp,
      cls: fieldCls !== undefined ? fieldCls / 100 : labCls, // CrUX reports CLS ×100 (e.g. 12 = 0.12); the Lighthouse audit already reports the real 0-1 value
      inpMs: fieldInp ?? null, // no lab equivalent — INP only exists as a field metric
      fieldDataAvailable,
    };
  } catch (err) {
    return { status: "error", message: err instanceof Error ? err.message : String(err) };
  }
}
