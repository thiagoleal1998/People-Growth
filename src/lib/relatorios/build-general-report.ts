import { createClient } from "@/lib/supabase/server";

export type GeneralReportData = {
  totalViews: number;
  uniqueVisitors: number;
  totalClicks: number;
  ctr: number;
  avgScrollDepth: number | null;
  dailyViews: { date: string; views: number }[];
  topPages: { label: string; views: number; uniques: number }[];
  topSources: { label: string; views: number; uniques: number }[];
  topLocations: { label: string; views: number; uniques: number }[];
  topAds: { title: string; slot: string; impressions: number; clicks: number; ctr: number }[];
};

// Same data shape as the "Visão geral" tab of src/app/admin/(dashboard)/relatorios/page.tsx
// and the "resumo"/"paginas"/"origens"/"localizacoes"/"anuncios" sections of
// /api/admin/relatorios/export/route.ts — shared here so the Word export and
// its preview read exactly the same numbers shown on screen, computed once.
export async function buildGeneralReportData(since: string | null, until: string | null): Promise<GeneralReportData> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  let viewsQuery = client
    .from("page_views")
    .select("path, article_id, visitor_id, referrer, utm_source, utm_campaign, scroll_depth, visitor_city, visitor_country, created_at", { count: "exact" })
    .range(0, 19999);
  if (since) viewsQuery = viewsQuery.gte("created_at", since);
  if (until) viewsQuery = viewsQuery.lte("created_at", until);

  let adEventsQuery = client.from("ad_events").select("ad_id, event_type").range(0, 19999);
  if (since) adEventsQuery = adEventsQuery.gte("created_at", since);
  if (until) adEventsQuery = adEventsQuery.lte("created_at", until);

  const [{ data: viewsData, count: viewsCount }, { data: adEventsData }, { data: articlesData }, { data: adsData }] = await Promise.all([
    viewsQuery,
    adEventsQuery,
    client.from("articles").select("id, title_pt"),
    client.from("ads").select("id, title, slot_key"),
  ]);

  const views = (viewsData ?? []) as {
    path: string;
    article_id: string | null;
    visitor_id: string;
    referrer: string | null;
    utm_source: string | null;
    utm_campaign: string | null;
    scroll_depth: number | null;
    visitor_city: string | null;
    visitor_country: string | null;
    created_at: string;
  }[];
  const adEvents = (adEventsData ?? []) as { ad_id: string | null; event_type: string }[];
  const articleTitles = new Map(((articlesData ?? []) as { id: string; title_pt: string }[]).map((a) => [a.id, a.title_pt]));
  const adsById = new Map(((adsData ?? []) as { id: string; title: string; slot_key: string }[]).map((a) => [a.id, a]));

  const totalViews = viewsCount ?? views.length;
  const uniqueVisitors = new Set(views.map((v) => v.visitor_id)).size;
  const totalImpressions = adEvents.filter((e) => e.event_type === "impression").length;
  const totalClicks = adEvents.filter((e) => e.event_type === "click").length;
  const ctr = totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(1)) : 0;
  const scrollSamples = views.map((v) => v.scroll_depth).filter((d): d is number => d != null);
  const avgScrollDepth = scrollSamples.length > 0 ? Math.round(scrollSamples.reduce((sum, d) => sum + d, 0) / scrollSamples.length) : null;

  const dailyMap = new Map<string, number>();
  for (const v of views) {
    const day = v.created_at.slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);
  }
  const dailyViews = Array.from(dailyMap.entries())
    .map(([date, count]) => ({ date, views: count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  function sourceLabel(v: { referrer: string | null; utm_source: string | null; utm_campaign: string | null }): string {
    if (v.utm_source) return v.utm_campaign ? `${v.utm_source} / ${v.utm_campaign}` : v.utm_source;
    if (v.referrer) {
      try {
        return new URL(v.referrer).hostname.replace(/^www\./, "");
      } catch {
        return "Outro";
      }
    }
    return "Direto";
  }
  function locationLabel(v: { visitor_city: string | null; visitor_country: string | null }): string {
    if (v.visitor_city && v.visitor_country) return `${v.visitor_city}, ${v.visitor_country}`;
    return v.visitor_city || v.visitor_country || "Desconhecida";
  }

  function topN(getLabel: (v: (typeof views)[number]) => string, n: number) {
    const map = new Map<string, { views: number; visitors: Set<string> }>();
    for (const v of views) {
      const label = getLabel(v);
      const entry = map.get(label) ?? { views: 0, visitors: new Set<string>() };
      entry.views++;
      entry.visitors.add(v.visitor_id);
      map.set(label, entry);
    }
    return Array.from(map.entries())
      .map(([label, v]) => ({ label, views: v.views, uniques: v.visitors.size }))
      .sort((a, b) => b.views - a.views)
      .slice(0, n);
  }

  const topPages = topN((v) => (v.article_id ? (articleTitles.get(v.article_id) ?? v.path) : v.path), 10);
  const topSources = topN(sourceLabel, 10);
  const topLocations = topN(locationLabel, 10);

  const adStats = new Map<string, { impressions: number; clicks: number }>();
  for (const e of adEvents) {
    if (!e.ad_id) continue;
    const s = adStats.get(e.ad_id) ?? { impressions: 0, clicks: 0 };
    if (e.event_type === "impression") s.impressions++;
    else s.clicks++;
    adStats.set(e.ad_id, s);
  }
  const topAds = Array.from(adStats.entries())
    .map(([id, s]) => {
      const info = adsById.get(id);
      return {
        title: info?.title ?? id,
        slot: info?.slot_key ?? "—",
        impressions: s.impressions,
        clicks: s.clicks,
        ctr: s.impressions > 0 ? Number(((s.clicks / s.impressions) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.impressions - a.impressions);

  return { totalViews, uniqueVisitors, totalClicks, ctr, avgScrollDepth, dailyViews, topPages, topSources, topLocations, topAds };
}
