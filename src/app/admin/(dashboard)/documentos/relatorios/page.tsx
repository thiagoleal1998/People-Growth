import Link from "next/link";
import { diffWords } from "diff";
import { Eye, Users, MousePointerClick, Percent, X, ThumbsUp, MessageCircle, Flag, MoveDown, Ticket, Bug, Search, Target } from "lucide-react";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { PageHeader, Card, EmptyState } from "@/components/admin/ui";
import { AD_SLOT_DEFS } from "../../publicidade/ad-slots";
import { ExportReportButton } from "./ExportReportButton";
import { ViewsTrendChart } from "@/components/admin/ViewsTrendChart";
import { PlanosClient, type GoalWithProgress, type AccountWithHistory } from "./PlanosClient";
import { computeGoalProgress } from "@/lib/goal-metrics";
import { getSearchConsoleSummary } from "@/lib/search-console";
import type { Article, Ad, Columnist, Comment, ActivityLog, InternalTicket, ErrorReport, Goal, SocialAccount, SocialFollowerSnapshot } from "@/types/database.types";

const PERIODS = [
  { key: "7", label: "7 dias" },
  { key: "30", label: "30 dias" },
  { key: "90", label: "90 dias" },
  { key: "all", label: "Tudo" },
] as const;

const TABS = [
  { key: "geral", label: "Visão geral" },
  { key: "artigos", label: "Artigos" },
  { key: "chamados", label: "Chamados" },
  { key: "atividade", label: "Relatório de atividade" },
  { key: "planos", label: "Planos e Projeções" },
] as const;

const TICKET_STATUS_LABELS: Record<string, string> = { open: "Aberto", in_progress: "Em andamento", resolved: "Resolvido" };
const TICKET_TYPE_LABELS: Record<string, string> = { bug: "Erro / bug", suggestion: "Sugestão de melhoria" };
const ERROR_STATUS_LABELS: Record<string, string> = { new: "Novo", reviewing: "Em análise", resolved: "Resolvido" };

function tally(items: string[], labels: Record<string, string>): { key: string; label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const it of items) counts.set(it, (counts.get(it) ?? 0) + 1);
  return Array.from(counts.entries())
    .map(([key, count]) => ({ key, label: labels[key] ?? key, count }))
    .sort((a, b) => b.count - a.count);
}

const ACTIVITY_ACTION_LABELS: Record<string, { label: string; color: string }> = {
  create: { label: "Criou", color: "#C89A4A" },
  update: { label: "Atualizou", color: "#315E9C" },
  delete: { label: "Excluiu", color: "#dc2626" },
  publish: { label: "Publicou", color: "#A07B3B" },
  login: { label: "Entrou", color: "#FFB703" },
  logout: { label: "Saiu", color: "var(--admin-faint)" },
  accept: { label: "Aceitou", color: "#16A34A" },
  decline: { label: "Recusou", color: "#dc2626" },
};

// "há 3 dias", "há 2 horas" — no date library in this codebase, and the
// granularity needed here (minute/hour/day/month) doesn't warrant adding
// one. "agora mesmo" covers the admin's own current page load, since
// last_seen_at is touched on every (dashboard)/layout.tsx render.
function formatRelativeTime(iso: string | null): string {
  if (!iso) return "nunca";
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "agora mesmo";
  if (minutes < 60) return `há ${minutes} minuto${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} hora${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `há ${days} dia${days === 1 ? "" : "s"}`;
  const months = Math.floor(days / 30);
  if (months < 12) return `há ${months} ${months === 1 ? "mês" : "meses"}`;
  const years = Math.floor(months / 12);
  return `há ${years} ano${years === 1 ? "" : "s"}`;
}

function renderWordDiff(before: string, after: string) {
  return diffWords(before, after).map((part, i) => {
    if (part.added) {
      return (
        <ins key={i} style={{ backgroundColor: "rgba(200, 154, 74,0.18)", color: "#A07B3B", textDecoration: "none", fontWeight: 700, borderRadius: "0.1875rem", padding: "0 0.125rem" }}>
          {part.value}
        </ins>
      );
    }
    if (part.removed) {
      return (
        <del key={i} style={{ backgroundColor: "rgba(220,38,38,0.1)", color: "#dc2626", borderRadius: "0.1875rem", padding: "0 0.125rem" }}>
          {part.value}
        </del>
      );
    }
    return <span key={i}>{part.value}</span>;
  });
}

function StatCard({ icon: Icon, label, value, color }: { icon: typeof Eye; label: string; value: string; color: string }) {
  return (
    <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.75rem" }}>
        <div style={{ width: "2.25rem", height: "2.25rem", borderRadius: "0.625rem", backgroundColor: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={17} color={color} />
        </div>
        <span style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--admin-text)" }}>{value}</div>
    </div>
  );
}

function Bar({ label, value, max, sub }: { label: string; value: number; max: number; sub?: string }) {
  const pct = max > 0 ? Math.max((value / max) * 100, 2) : 0;
  return (
    <div style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.25rem", gap: "1rem" }}>
        <span style={{ fontSize: "0.8125rem", color: "var(--admin-text)", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ fontSize: "0.75rem", color: "var(--admin-faint)", flexShrink: 0 }}>
          {value.toLocaleString("pt-BR")}{sub ? ` · ${sub}` : ""}
        </span>
      </div>
      <div style={{ height: "0.5rem", borderRadius: "9999px", backgroundColor: "var(--admin-surface-alt)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: "9999px", backgroundColor: "#315E9C" }} />
      </div>
    </div>
  );
}

function DailyChart({ days }: { days: { date: string; impressions: number; clicks: number }[] }) {
  const shown = days.slice(-60);
  const max = Math.max(1, ...shown.map((d) => Math.max(d.impressions, d.clicks)));

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "160px", overflowX: "auto", paddingBottom: "0.5rem" }}>
        {shown.map((d) => (
          <div
            key={d.date}
            title={`${new Date(d.date).toLocaleDateString("pt-BR")}: ${d.impressions} impressões, ${d.clicks} cliques`}
            style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "140px", flexShrink: 0 }}
          >
            <div style={{ width: "6px", height: `${(d.impressions / max) * 140}px`, backgroundColor: "#315E9C", borderRadius: "2px 2px 0 0" }} />
            <div style={{ width: "6px", height: `${(d.clicks / max) * 140}px`, backgroundColor: "#FFB703", borderRadius: "2px 2px 0 0" }} />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "1.25rem", fontSize: "0.75rem", color: "var(--admin-muted)" }}>
        <span><span style={{ display: "inline-block", width: 8, height: 8, backgroundColor: "#315E9C", borderRadius: 2, marginRight: 4 }} />Impressões</span>
        <span><span style={{ display: "inline-block", width: 8, height: 8, backgroundColor: "#FFB703", borderRadius: 2, marginRight: 4 }} />Cliques</span>
      </div>
    </div>
  );
}

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; from?: string; to?: string; ad?: string; tab?: string; user?: string; view?: string }>;
}) {
  const { period = "30", from, to, ad: adParam, tab = "geral", user: userFilter, view = "log" } = await searchParams;

  // Guards against a malformed ?from=/?to= crashing the page with an
  // uncaught RangeError — only a strict YYYY-MM-DD value is accepted.
  function parseDateParam(value: string | undefined, timeSuffix: string): string | null {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(`${value}T${timeSuffix}`);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  const validFrom = parseDateParam(from, "00:00:00");
  const validTo = parseDateParam(to, "23:59:59");
  const usingCustomRange = Boolean(validFrom || validTo);

  let since: string | null;
  let until: string | null = null;
  if (usingCustomRange) {
    since = validFrom;
    until = validTo;
  } else {
    const days = period === "all" ? null : Number(period) || 30;
    since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString() : null;
  }

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  // PostgREST caps any unranged .select() at 1000 rows by default — silently,
  // no error, so a month with >=1000 page views used to make every number on
  // this tab (and the export) freeze at exactly 1000. `{ count: "exact" }`
  // asks Postgres for the TRUE total regardless of the row range below, so
  // totalViews/totalImpressions/totalClicks stay accurate forever; the
  // explicit .range() just raises the ceiling for the numbers that do need
  // the actual rows in JS (unique visitors, top pages/sources/locations,
  // scroll-depth average) from 1000 to 20000 — comfortably above this site's
  // current traffic. If traffic ever outgrows that too, the real fix is a
  // Postgres aggregation function instead of fetching raw rows at all.
  let viewsQuery = client
    .from("page_views")
    .select("path, page_type, article_id, visitor_id, referrer, utm_source, utm_campaign, scroll_depth, visitor_city, visitor_country, created_at", { count: "exact" })
    .range(0, 19999);
  if (since) viewsQuery = viewsQuery.gte("created_at", since);
  if (until) viewsQuery = viewsQuery.lte("created_at", until);
  let adEventsQuery = client.from("ad_events").select("ad_slot_key, ad_id, event_type").range(0, 19999);
  if (since) adEventsQuery = adEventsQuery.gte("created_at", since);
  if (until) adEventsQuery = adEventsQuery.lte("created_at", until);
  let impressionsCountQuery = client.from("ad_events").select("*", { count: "exact", head: true }).eq("event_type", "impression");
  if (since) impressionsCountQuery = impressionsCountQuery.gte("created_at", since);
  if (until) impressionsCountQuery = impressionsCountQuery.lte("created_at", until);
  let clicksCountQuery = client.from("ad_events").select("*", { count: "exact", head: true }).eq("event_type", "click");
  if (since) clicksCountQuery = clicksCountQuery.gte("created_at", since);
  if (until) clicksCountQuery = clicksCountQuery.lte("created_at", until);

  const [
    { data: viewsData, count: viewsCount },
    { data: adEventsData },
    { data: articlesData },
    { data: adsData },
    { count: impressionsCount },
    { count: clicksCount },
  ] = await Promise.all([viewsQuery, adEventsQuery, client.from("articles").select("id, title_pt"), client.from("ads").select("id, title, slot_key"), impressionsCountQuery, clicksCountQuery]);

  const views = (viewsData ?? []) as {
    path: string;
    page_type: string;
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
  const adEvents = (adEventsData ?? []) as { ad_slot_key: string; ad_id: string | null; event_type: string }[];
  const articleTitles = new Map(((articlesData ?? []) as Pick<Article, "id" | "title_pt">[]).map((a) => [a.id, a.title_pt]));
  const slotLabels = new Map<string, string>(AD_SLOT_DEFS.map((d) => [d.key, d.label]));
  const adsById = new Map<string, Pick<Ad, "id" | "title" | "slot_key">>(
    ((adsData ?? []) as Pick<Ad, "id" | "title" | "slot_key">[]).map((a) => [a.id, a])
  );

  const totalViews = viewsCount ?? views.length;
  const uniqueVisitors = new Set(views.map((v) => v.visitor_id)).size;
  const totalImpressions = impressionsCount ?? 0;
  const totalClicks = clicksCount ?? 0;
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : "0";
  const scrollSamples = views.map((v) => v.scroll_depth).filter((d): d is number => d != null);
  const avgScrollDepth = scrollSamples.length > 0 ? Math.round(scrollSamples.reduce((sum, d) => sum + d, 0) / scrollSamples.length) : null;

  // Same day-bucketing as adDetail's chart below (slice(0,10) on the ISO
  // timestamp) — one series, visitors are a Set so a repeat visit on the
  // same day only counts once per day, same as uniqueVisitors above.
  const dailyViewsMap = new Map<string, { views: number; visitors: Set<string> }>();
  for (const v of views) {
    const day = v.created_at.slice(0, 10);
    const entry = dailyViewsMap.get(day) ?? { views: 0, visitors: new Set<string>() };
    entry.views++;
    entry.visitors.add(v.visitor_id);
    dailyViewsMap.set(day, entry);
  }
  const dailyViews = Array.from(dailyViewsMap.entries())
    .map(([date, v]) => ({ date, views: v.views, visitors: v.visitors.size }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Gated to this one tab, unlike the page_views/ad_events queries above —
  // those are cheap local Postgres reads regardless of which tab ends up
  // rendering, but this is a real external API call to Google, so it's
  // only worth making when "Visão geral" is actually what's being shown.
  // Mirrors the SAME period/date-range the rest of this tab is using — so
  // the two "despite coming from different places" numbers are at least
  // never silently talking about different windows of time. Search
  // Console only keeps ~16 months of history, so that's the fallback for
  // "Tudo" (no lower bound at all, unlike the internal numbers).
  const sixteenMonthsAgo = new Date();
  sixteenMonthsAgo.setMonth(sixteenMonthsAgo.getMonth() - 16);
  const searchConsole =
    tab === "geral"
      ? await getSearchConsoleSummary({
          startDate: since ? new Date(since) : sixteenMonthsAgo,
          endDate: until ? new Date(until) : new Date(),
        })
      : null;

  const byPath = new Map<string, { views: number; visitors: Set<string>; title: string }>();
  for (const v of views) {
    const label = v.article_id ? (articleTitles.get(v.article_id) ?? v.path) : v.path;
    const entry = byPath.get(v.path) ?? { views: 0, visitors: new Set<string>(), title: label };
    entry.views++;
    entry.visitors.add(v.visitor_id);
    byPath.set(v.path, entry);
  }
  const topPages = Array.from(byPath.entries())
    .map(([path, v]) => ({ path, views: v.views, uniques: v.visitors.size, title: v.title }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);
  const maxPageViews = topPages[0]?.views ?? 0;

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

  const bySource = new Map<string, { views: number; visitors: Set<string> }>();
  for (const v of views) {
    const label = sourceLabel(v);
    const entry = bySource.get(label) ?? { views: 0, visitors: new Set<string>() };
    entry.views++;
    entry.visitors.add(v.visitor_id);
    bySource.set(label, entry);
  }
  const topSources = Array.from(bySource.entries())
    .map(([source, v]) => ({ source, views: v.views, uniques: v.visitors.size }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);
  const maxSourceViews = topSources[0]?.views ?? 0;

  // The one apples-to-apples sanity check against Search Console: total
  // page_views and GSC's organic-search clicks aren't the same thing (ours
  // counts every visit from anywhere — direct, social, ads — theirs counts
  // only Google search clicks), so there's no single "accuracy %" between
  // them. But page_views arriving with no utm_source (rules out a tracked
  // Google Ads click) and a referrer hostname under google.* IS measuring
  // the same real-world event GSC's "clicks" counts — someone clicking a
  // Google organic search result — just from our side of it. A gap
  // between the two is expected (ad blockers and JS-disabled browsers
  // never fire our own tracker at all, "referrer stripping" in some
  // browsers/extensions hides the referrer entirely — read as "Direto"
  // here instead of Google — and GSC's own click count already excludes
  // traffic it classifies as automated); a gap that's small and stable
  // over time is the actual signal that our tracking is credible, not a
  // single ratio treated as "percent accurate".
  let googleOrganicViews = 0;
  const googleOrganicVisitors = new Set<string>();
  for (const v of views) {
    if (v.utm_source) continue;
    if (!v.referrer) continue;
    try {
      // The bare "google.<tld>" host only — a real search-results-page
      // referrer never has a subdomain. Deliberately excludes a product
      // subdomain like mail./translate./accounts.google.com, which would
      // otherwise count an email or translated-page click as a search one.
      if (/^google\.[a-z.]+$/.test(new URL(v.referrer).hostname.replace(/^www\./, ""))) {
        googleOrganicViews++;
        googleOrganicVisitors.add(v.visitor_id);
      }
    } catch {
      // Malformed referrer — not Google either way.
    }
  }

  function locationLabel(v: { visitor_city: string | null; visitor_country: string | null }): string {
    if (v.visitor_city && v.visitor_country) return `${v.visitor_city}, ${v.visitor_country}`;
    return v.visitor_city || v.visitor_country || "Desconhecida";
  }

  const byLocation = new Map<string, { views: number; visitors: Set<string> }>();
  for (const v of views) {
    const label = locationLabel(v);
    const entry = byLocation.get(label) ?? { views: 0, visitors: new Set<string>() };
    entry.views++;
    entry.visitors.add(v.visitor_id);
    byLocation.set(label, entry);
  }
  const topLocations = Array.from(byLocation.entries())
    .map(([location, v]) => ({ location, views: v.views, uniques: v.visitors.size }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);
  const maxLocationViews = topLocations[0]?.views ?? 0;

  const statsByAd = new Map<string, { impressions: number; clicks: number }>();
  for (const e of adEvents) {
    if (!e.ad_id) continue;
    const s = statsByAd.get(e.ad_id) ?? { impressions: 0, clicks: 0 };
    if (e.event_type === "impression") s.impressions++;
    else s.clicks++;
    statsByAd.set(e.ad_id, s);
  }

  let adDetail: { label: string; days: { date: string; impressions: number; clicks: number }[] } | null = null;
  if (adParam) {
    let adDetailQuery = client.from("ad_events").select("event_type, created_at").eq("ad_id", adParam);
    if (since) adDetailQuery = adDetailQuery.gte("created_at", since);
    if (until) adDetailQuery = adDetailQuery.lte("created_at", until);
    const { data: adDetailEvents } = await adDetailQuery;
    const byDay = new Map<string, { impressions: number; clicks: number }>();
    for (const e of (adDetailEvents ?? []) as { event_type: string; created_at: string }[]) {
      const day = e.created_at.slice(0, 10);
      const d = byDay.get(day) ?? { impressions: 0, clicks: 0 };
      if (e.event_type === "impression") d.impressions++;
      else d.clicks++;
      byDay.set(day, d);
    }
    const adInfo = adsById.get(adParam);
    adDetail = {
      label: adInfo ? `${adInfo.title} · ${slotLabels.get(adInfo.slot_key) ?? adInfo.slot_key}` : adParam,
      days: Array.from(byDay.entries()).map(([date, v]) => ({ date, ...v })).sort((a, b) => a.date.localeCompare(b.date)),
    };
  }

  const rangeQuery: Record<string, string> = usingCustomRange ? { ...(from ? { from } : {}), ...(to ? { to } : {}) } : { period };

  let articleStats: {
    id: string;
    title: string;
    columnist: string;
    views: number;
    comments: number;
    likes: number;
    reports: number;
    avgScrollDepth: number | null;
  }[] = [];
  if (tab === "artigos") {
    // Same missing-range anti-pattern as the Visão geral tab above (plus
    // this one wasn't even scoped to the selected period at all) — scoped
    // to since/until now, and ranged well past the implicit 1000-row cap.
    let articleScrollQuery = client.from("page_views").select("article_id, scroll_depth").not("article_id", "is", null).not("scroll_depth", "is", null).range(0, 19999);
    if (since) articleScrollQuery = articleScrollQuery.gte("created_at", since);
    if (until) articleScrollQuery = articleScrollQuery.lte("created_at", until);

    const [{ data: articlesForStats }, { data: columnistsData }, { data: commentsData }, { data: scrollData }] = await Promise.all([
      client.from("articles").select("id, title_pt, columnist_id, views").eq("status", "published"),
      client.from("columnists").select("id, name"),
      client.from("comments").select("article_id, likes, reports"),
      articleScrollQuery,
    ]);
    const columnistNames = new Map(((columnistsData ?? []) as Pick<Columnist, "id" | "name">[]).map((a) => [a.id, a.name]));
    const byArticle = new Map<string, { comments: number; likes: number; reports: number }>();
    for (const c of (commentsData ?? []) as Pick<Comment, "article_id" | "likes" | "reports">[]) {
      const entry = byArticle.get(c.article_id) ?? { comments: 0, likes: 0, reports: 0 };
      entry.comments++;
      entry.likes += c.likes;
      entry.reports += c.reports;
      byArticle.set(c.article_id, entry);
    }
    const scrollByArticle = new Map<string, number[]>();
    for (const v of (scrollData ?? []) as { article_id: string; scroll_depth: number }[]) {
      const arr = scrollByArticle.get(v.article_id) ?? [];
      arr.push(v.scroll_depth);
      scrollByArticle.set(v.article_id, arr);
    }
    articleStats = ((articlesForStats ?? []) as Pick<Article, "id" | "title_pt" | "columnist_id" | "views">[])
      .map((a) => {
        const s = byArticle.get(a.id) ?? { comments: 0, likes: 0, reports: 0 };
        const scrollSamplesForArticle = scrollByArticle.get(a.id);
        const avgScrollDepth = scrollSamplesForArticle?.length
          ? Math.round(scrollSamplesForArticle.reduce((sum, d) => sum + d, 0) / scrollSamplesForArticle.length)
          : null;
        return {
          id: a.id,
          title: a.title_pt,
          columnist: a.columnist_id ? (columnistNames.get(a.columnist_id) ?? "—") : "—",
          views: a.views,
          comments: s.comments,
          likes: s.likes,
          reports: s.reports,
          avgScrollDepth,
        };
      })
      .sort((a, b) => b.views - a.views);
  }

  let activityLogs: ActivityLog[] = [];
  let activityUsers: { email: string; name: string }[] = [];
  let activityNameByEmail = new Map<string, string>();
  let lastAccessRows: { email: string; name: string; role: "admin" | "columnist"; lastSeenAt: string | null }[] = [];
  if (tab === "atividade") {
    let activityQuery = client.from("activity_log").select("*").order("created_at", { ascending: false }).limit(150);
    if (since) activityQuery = activityQuery.gte("created_at", since);
    if (until) activityQuery = activityQuery.lte("created_at", until);
    if (userFilter) activityQuery = activityQuery.eq("user_email", userFilter);

    // user_profiles only lets a session see its own row (RLS) — this list
    // needs every admin/columnist, so it goes through the service role, same
    // as the Usuários page does.
    const admin = await createAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adminClient = admin as any;

    const [{ data: activityData }, { data: allUsersData }] = await Promise.all([
      activityQuery,
      adminClient.from("user_profiles").select("email, columnist_id, role, last_seen_at").order("email"),
    ]);
    activityLogs = (activityData ?? []) as ActivityLog[];

    const profiles = (allUsersData ?? []) as { email: string; columnist_id: string | null; role: "admin" | "columnist"; last_seen_at: string | null }[];
    const columnistIds = profiles.map((p) => p.columnist_id).filter((id): id is string => Boolean(id));
    let columnistNamesById = new Map<string, string>();
    if (columnistIds.length > 0) {
      const { data: columnistsData } = await adminClient.from("columnists").select("id, name").in("id", columnistIds);
      columnistNamesById = new Map(((columnistsData ?? []) as { id: string; name: string }[]).map((a) => [a.id, a.name]));
    }

    activityUsers = profiles.map((p) => ({
      email: p.email,
      name: (p.columnist_id && columnistNamesById.get(p.columnist_id)) || p.email,
    }));
    activityNameByEmail = new Map(activityUsers.map((u) => [u.email, u.name]));

    // Most recently active first — surfaces who's gone quiet without
    // having to scan a sorted-by-email list.
    lastAccessRows = profiles
      .map((p) => ({
        email: p.email,
        name: (p.columnist_id && columnistNamesById.get(p.columnist_id)) || p.email,
        role: p.role,
        lastSeenAt: p.last_seen_at,
      }))
      .sort((a, b) => {
        if (!a.lastSeenAt && !b.lastSeenAt) return 0;
        if (!a.lastSeenAt) return 1;
        if (!b.lastSeenAt) return -1;
        return new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime();
      });
  }

  let chamadosStats: {
    totalTickets: number;
    openTickets: number;
    ticketsByStatus: { key: string; label: string; count: number }[];
    ticketsByType: { key: string; label: string; count: number }[];
    ticketsByAssignee: { name: string; count: number }[];
    totalErrors: number;
    pendingErrors: number;
    errorsByStatus: { key: string; label: string; count: number }[];
    errorsByPage: { page: string; count: number }[];
  } | null = null;
  if (tab === "chamados") {
    let ticketsQuery = client.from("internal_tickets").select("type, status, assigned_to_name, created_at");
    if (since) ticketsQuery = ticketsQuery.gte("created_at", since);
    if (until) ticketsQuery = ticketsQuery.lte("created_at", until);
    let errorsQuery = client.from("error_reports").select("status, page_url, created_at");
    if (since) errorsQuery = errorsQuery.gte("created_at", since);
    if (until) errorsQuery = errorsQuery.lte("created_at", until);

    const [{ data: ticketsData }, { data: errorsData }] = await Promise.all([ticketsQuery, errorsQuery]);
    const tickets = (ticketsData ?? []) as Pick<InternalTicket, "type" | "status" | "assigned_to_name" | "created_at">[];
    const errors = (errorsData ?? []) as Pick<ErrorReport, "status" | "page_url" | "created_at">[];

    const assigneeCounts = new Map<string, number>();
    for (const t of tickets) {
      const name = t.assigned_to_name ?? "Não atribuído";
      assigneeCounts.set(name, (assigneeCounts.get(name) ?? 0) + 1);
    }

    const pageCounts = new Map<string, number>();
    for (const e of errors) pageCounts.set(e.page_url, (pageCounts.get(e.page_url) ?? 0) + 1);

    chamadosStats = {
      totalTickets: tickets.length,
      openTickets: tickets.filter((t) => t.status !== "resolved").length,
      ticketsByStatus: tally(tickets.map((t) => t.status), TICKET_STATUS_LABELS),
      ticketsByType: tally(tickets.map((t) => t.type), TICKET_TYPE_LABELS),
      ticketsByAssignee: Array.from(assigneeCounts.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      totalErrors: errors.length,
      pendingErrors: errors.filter((e) => e.status !== "resolved").length,
      errorsByStatus: tally(errors.map((e) => e.status), ERROR_STATUS_LABELS),
      errorsByPage: Array.from(pageCounts.entries())
        .map(([page, count]) => ({ page, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
    };
  }

  let goalsWithProgress: GoalWithProgress[] = [];
  let accountsWithHistory: AccountWithHistory[] = [];
  if (tab === "planos") {
    const [{ data: goalsData }, { data: accountsData }] = await Promise.all([
      client.from("goals").select("*").neq("status", "archived").order("target_date", { ascending: true }).range(0, 999),
      client.from("social_accounts").select("*").range(0, 999),
    ]);
    const goals = (goalsData ?? []) as Goal[];
    const accounts = (accountsData ?? []) as SocialAccount[];
    const accountById = new Map(accounts.map((a) => [a.id, a]));

    goalsWithProgress = await Promise.all(
      goals.map(async (g) => {
        const progress = await computeGoalProgress(client, g);
        const account = g.social_account_id ? accountById.get(g.social_account_id) : undefined;
        return { ...g, ...progress, socialAccountLabel: account ? account.display_name || account.handle : null };
      })
    );

    const accountIds = accounts.map((a) => a.id);
    // eslint-disable-next-line react-hooks/purity
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    // eslint-disable-next-line react-hooks/purity
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const snapshotsByAccount = new Map<string, SocialFollowerSnapshot[]>();
    if (accountIds.length > 0) {
      const { data: snapshotsData } = await client
        .from("social_follower_snapshots")
        .select("*")
        .in("account_id", accountIds)
        .order("fetched_at", { ascending: false })
        .range(0, 1999);
      for (const s of (snapshotsData ?? []) as SocialFollowerSnapshot[]) {
        const arr = snapshotsByAccount.get(s.account_id) ?? [];
        arr.push(s);
        snapshotsByAccount.set(s.account_id, arr);
      }
    }

    // Snapshots for an account arrive sorted newest-first — the first one
    // at or before a cutoff is the closest reading from that point in time.
    function closestBefore(snaps: SocialFollowerSnapshot[], cutoffISO: string): SocialFollowerSnapshot | null {
      return snaps.find((s) => s.fetched_at <= cutoffISO) ?? null;
    }

    accountsWithHistory = accounts.map((a) => {
      const snaps = snapshotsByAccount.get(a.id) ?? [];
      const current = snaps[0] ?? null;
      const past7 = closestBefore(snaps, sevenDaysAgo);
      const past30 = closestBefore(snaps, thirtyDaysAgo);
      return {
        ...a,
        currentCount: current?.follower_count ?? null,
        currentSource: current?.source ?? null,
        currentFetchedAt: current?.fetched_at ?? null,
        delta7d: current && past7 ? current.follower_count - past7.follower_count : null,
        delta30d: current && past30 ? current.follower_count - past30.follower_count : null,
      };
    });
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.25rem", borderBottom: "1px solid var(--admin-border)", paddingBottom: "1rem" }}>
        {[
          { label: "Atas", href: "/admin/documentos" },
          { label: "Estratégia", href: "/admin/documentos?tab=estrategia" },
          { label: "Relatórios", href: "/admin/documentos/relatorios", active: true },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "0.5rem",
              fontWeight: 700,
              fontSize: "0.8125rem",
              border: `1px solid ${item.active ? "#315E9C" : "var(--admin-border-strong)"}`,
              backgroundColor: item.active ? "rgba(49, 94, 156,0.1)" : "var(--admin-surface)",
              color: item.active ? "#315E9C" : "var(--admin-text-secondary)",
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <PageHeader
        title="Relatórios"
        subtitle="Métricas reais de audiência do site — visitas anônimas, sem cookies de rastreamento."
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", gap: "0.25rem", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.625rem", padding: "0.25rem", width: "fit-content" }}>
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.key === "geral" ? `/admin/documentos/relatorios?${new URLSearchParams(rangeQuery).toString()}` : `/admin/documentos/relatorios?tab=${t.key}`}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                fontSize: "0.8125rem",
                fontWeight: 700,
                textDecoration: "none",
                color: tab === t.key ? "white" : "var(--admin-muted)",
                backgroundColor: tab === t.key ? "#315E9C" : "transparent",
              }}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <ExportReportButton tab={tab} period={period} from={from} to={to} userFilter={userFilter} />
      </div>

      {tab === "artigos" ? (
        <Card>
          {articleStats.length === 0 ? (
            <EmptyState text="Nenhum artigo publicado ainda." />
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                  {["Artigo", "Colunista", "Visualizações", "Leitura média", "Comentários", "Curtidas", "Denúncias"].map((h) => (
                    <th key={h} style={{ padding: "0.75rem 1.25rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {articleStats.map((a) => (
                  <tr key={a.id} style={{ borderTop: "1px solid var(--admin-border)" }}>
                    <td style={{ padding: "0.875rem 1.25rem", fontWeight: 600, color: "var(--admin-text)", fontSize: "0.875rem", maxWidth: "320px" }}>
                      <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.title}</div>
                    </td>
                    <td style={{ padding: "0.875rem 1.25rem", color: "var(--admin-text-secondary)", fontSize: "0.875rem" }}>{a.columnist}</td>
                    <td style={{ padding: "0.875rem 1.25rem", color: "var(--admin-text-secondary)", fontSize: "0.875rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}><Eye size={13} /> {a.views.toLocaleString("pt-BR")}</span>
                    </td>
                    <td style={{ padding: "0.875rem 1.25rem", fontSize: "0.875rem" }}>
                      {a.avgScrollDepth != null ? (
                        <span style={{ display: "flex", alignItems: "center", gap: "0.375rem", color: "var(--admin-text-secondary)" }}><MoveDown size={13} /> {a.avgScrollDepth}%</span>
                      ) : (
                        <span style={{ color: "var(--admin-faint)" }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: "0.875rem 1.25rem", color: "var(--admin-text-secondary)", fontSize: "0.875rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}><MessageCircle size={13} /> {a.comments}</span>
                    </td>
                    <td style={{ padding: "0.875rem 1.25rem", color: "var(--admin-text-secondary)", fontSize: "0.875rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}><ThumbsUp size={13} /> {a.likes}</span>
                    </td>
                    <td style={{ padding: "0.875rem 1.25rem", fontSize: "0.875rem" }}>
                      {a.reports > 0 ? (
                        <span style={{ display: "flex", alignItems: "center", gap: "0.375rem", color: "#dc2626", fontWeight: 700 }}><Flag size={13} /> {a.reports}</span>
                      ) : (
                        <span style={{ color: "var(--admin-faint)" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      ) : tab === "chamados" ? (
        <>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center", marginBottom: "1.25rem" }}>
            <div style={{ display: "flex", gap: "0.25rem", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.625rem", padding: "0.25rem" }}>
              {PERIODS.map((p) => (
                <Link
                  key={p.key}
                  href={`/admin/documentos/relatorios?tab=chamados&period=${p.key}`}
                  style={{
                    padding: "0.375rem 0.75rem",
                    borderRadius: "0.375rem",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    textDecoration: "none",
                    color: !usingCustomRange && period === p.key ? "white" : "var(--admin-muted)",
                    backgroundColor: !usingCustomRange && period === p.key ? "#315E9C" : "transparent",
                  }}
                >
                  {p.label}
                </Link>
              ))}
            </div>

            <form
              method="get"
              style={{ display: "flex", gap: "0.5rem", alignItems: "center", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.625rem", padding: "0.375rem 0.625rem" }}
            >
              <input type="hidden" name="tab" value="chamados" />
              <input
                type="date"
                name="from"
                defaultValue={from ?? ""}
                style={{ border: "1px solid var(--admin-border-strong)", borderRadius: "0.375rem", padding: "0.3rem 0.5rem", fontSize: "0.8125rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }}
              />
              <span style={{ color: "var(--admin-faint)", fontSize: "0.8125rem" }}>até</span>
              <input
                type="date"
                name="to"
                defaultValue={to ?? ""}
                style={{ border: "1px solid var(--admin-border-strong)", borderRadius: "0.375rem", padding: "0.3rem 0.5rem", fontSize: "0.8125rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }}
              />
              <button
                type="submit"
                style={{ backgroundColor: "#315E9C", color: "white", border: "none", borderRadius: "0.375rem", padding: "0.375rem 0.875rem", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}
              >
                Aplicar
              </button>
            </form>
          </div>

          {chamadosStats && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "1.25rem", marginBottom: "1.5rem" }}>
                <StatCard icon={Ticket} label="Chamados internos" value={chamadosStats.totalTickets.toLocaleString("pt-BR")} color="#315E9C" />
                <StatCard icon={Ticket} label="Chamados em aberto" value={chamadosStats.openTickets.toLocaleString("pt-BR")} color="#cc9200" />
                <StatCard icon={Bug} label="Erros reportados" value={chamadosStats.totalErrors.toLocaleString("pt-BR")} color="#dc2626" />
                <StatCard icon={Bug} label="Erros pendentes" value={chamadosStats.pendingErrors.toLocaleString("pt-BR")} color="#cc9200" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(420px, 100%), 1fr))", gap: "1.25rem" }}>
                <Card>
                  <div style={{ padding: "1.5rem" }}>
                    <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Chamados internos — por status</h2>
                    {chamadosStats.ticketsByStatus.length === 0 ? (
                      <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Nenhum chamado neste período.</p>
                    ) : (
                      chamadosStats.ticketsByStatus.map((s) => (
                        <Bar key={s.key} label={s.label} value={s.count} max={chamadosStats!.ticketsByStatus[0].count} />
                      ))
                    )}
                  </div>
                </Card>

                <Card>
                  <div style={{ padding: "1.5rem" }}>
                    <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Chamados internos — por tipo</h2>
                    {chamadosStats.ticketsByType.length === 0 ? (
                      <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Nenhum chamado neste período.</p>
                    ) : (
                      chamadosStats.ticketsByType.map((t) => (
                        <Bar key={t.key} label={t.label} value={t.count} max={chamadosStats!.ticketsByType[0].count} />
                      ))
                    )}
                  </div>
                </Card>

                <Card>
                  <div style={{ padding: "1.5rem" }}>
                    <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Chamados internos — por responsável</h2>
                    {chamadosStats.ticketsByAssignee.length === 0 ? (
                      <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Nenhum chamado neste período.</p>
                    ) : (
                      chamadosStats.ticketsByAssignee.map((a) => (
                        <Bar key={a.name} label={a.name} value={a.count} max={chamadosStats!.ticketsByAssignee[0].count} />
                      ))
                    )}
                  </div>
                </Card>

                <Card>
                  <div style={{ padding: "1.5rem" }}>
                    <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Erros reportados — por status</h2>
                    {chamadosStats.errorsByStatus.length === 0 ? (
                      <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Nenhum erro reportado neste período.</p>
                    ) : (
                      chamadosStats.errorsByStatus.map((s) => (
                        <Bar key={s.key} label={s.label} value={s.count} max={chamadosStats!.errorsByStatus[0].count} />
                      ))
                    )}
                  </div>
                </Card>

                <Card>
                  <div style={{ padding: "1.5rem" }}>
                    <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Páginas com mais erros reportados</h2>
                    {chamadosStats.errorsByPage.length === 0 ? (
                      <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Nenhum erro reportado neste período.</p>
                    ) : (
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                        <thead>
                          <tr>
                            {["Página", "Erros reportados"].map((h) => (
                              <th key={h} style={{ textAlign: "left", padding: "0.5rem 0", color: "var(--admin-muted)", fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase" }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {chamadosStats.errorsByPage.map((p) => (
                            <tr key={p.page} style={{ borderTop: "1px solid var(--admin-border)" }}>
                              <td style={{ padding: "0.625rem 0", color: "var(--admin-text)", fontWeight: 600, wordBreak: "break-all" }}>{p.page}</td>
                              <td style={{ padding: "0.625rem 0", color: "var(--admin-text-secondary)" }}>{p.count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </Card>
              </div>
            </>
          )}
        </>
      ) : tab === "atividade" ? (
        <>
          <div style={{ display: "flex", gap: "0.25rem", marginBottom: "1.25rem", width: "fit-content" }}>
            {[{ key: "log", label: "Atividade" }, { key: "acesso", label: "Último acesso" }].map((v) => (
              <Link
                key={v.key}
                href={`/admin/documentos/relatorios?tab=atividade&view=${v.key}${!usingCustomRange ? `&period=${period}` : ""}${from ? `&from=${from}` : ""}${to ? `&to=${to}` : ""}${userFilter ? `&user=${encodeURIComponent(userFilter)}` : ""}`}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "0.5rem",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  textDecoration: "none",
                  color: view === v.key ? "white" : "var(--admin-muted)",
                  backgroundColor: view === v.key ? "#315E9C" : "var(--admin-surface)",
                  border: "1px solid var(--admin-border)",
                }}
              >
                {v.label}
              </Link>
            ))}
          </div>

          {view === "acesso" ? (
            <Card>
              <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--admin-border-strong)" }}>
                <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)" }}>Último acesso</h2>
                <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginTop: "0.25rem" }}>Quando cada pessoa usou o painel pela última vez.</p>
              </div>
              {lastAccessRows.length === 0 ? (
                <EmptyState text="Nenhum usuário cadastrado." />
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                      {["Usuário", "Papel", "Último acesso", "Há quanto tempo"].map((h) => (
                        <th key={h} style={{ padding: "0.75rem 1.25rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lastAccessRows.map((u) => (
                      <tr key={u.email} style={{ borderTop: "1px solid var(--admin-border)" }}>
                        <td style={{ padding: "0.75rem 1.25rem", fontWeight: 600, color: "var(--admin-text)", fontSize: "0.8125rem" }}>{u.name}</td>
                        <td style={{ padding: "0.75rem 1.25rem" }}>
                          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: u.role === "admin" ? "#315E9C" : "#A07B3B", backgroundColor: u.role === "admin" ? "rgba(49, 94, 156,0.1)" : "rgba(200, 154, 74,0.1)", padding: "0.1875rem 0.5rem", borderRadius: "0.375rem" }}>
                            {u.role === "admin" ? "Admin" : "Colunista"}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem 1.25rem", color: "var(--admin-text-secondary)", fontSize: "0.8125rem", whiteSpace: "nowrap" }}>
                          {u.lastSeenAt ? new Date(u.lastSeenAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }) : "—"}
                        </td>
                        <td style={{ padding: "0.75rem 1.25rem", color: u.lastSeenAt ? "var(--admin-faint)" : "#dc2626", fontSize: "0.8125rem", fontWeight: u.lastSeenAt ? 400 : 700 }}>
                          {formatRelativeTime(u.lastSeenAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          ) : (
            <>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center", marginBottom: "1.25rem" }}>
            <div style={{ display: "flex", gap: "0.25rem", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.625rem", padding: "0.25rem" }}>
              {PERIODS.map((p) => (
                <Link
                  key={p.key}
                  href={`/admin/documentos/relatorios?tab=atividade&period=${p.key}${userFilter ? `&user=${encodeURIComponent(userFilter)}` : ""}`}
                  style={{
                    padding: "0.375rem 0.75rem",
                    borderRadius: "0.375rem",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    textDecoration: "none",
                    color: !usingCustomRange && period === p.key ? "white" : "var(--admin-muted)",
                    backgroundColor: !usingCustomRange && period === p.key ? "#315E9C" : "transparent",
                  }}
                >
                  {p.label}
                </Link>
              ))}
            </div>

            <form
              method="get"
              style={{ display: "flex", gap: "0.5rem", alignItems: "center", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.625rem", padding: "0.375rem 0.625rem" }}
            >
              <input type="hidden" name="tab" value="atividade" />
              {userFilter && <input type="hidden" name="user" value={userFilter} />}
              <input
                type="date"
                name="from"
                defaultValue={from ?? ""}
                style={{ border: "1px solid var(--admin-border-strong)", borderRadius: "0.375rem", padding: "0.3rem 0.5rem", fontSize: "0.8125rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }}
              />
              <span style={{ color: "var(--admin-faint)", fontSize: "0.8125rem" }}>até</span>
              <input
                type="date"
                name="to"
                defaultValue={to ?? ""}
                style={{ border: "1px solid var(--admin-border-strong)", borderRadius: "0.375rem", padding: "0.3rem 0.5rem", fontSize: "0.8125rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }}
              />
              <button
                type="submit"
                style={{ backgroundColor: "#315E9C", color: "white", border: "none", borderRadius: "0.375rem", padding: "0.375rem 0.875rem", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}
              >
                Aplicar
              </button>
            </form>

            <form method="get" style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input type="hidden" name="tab" value="atividade" />
              {!usingCustomRange && <input type="hidden" name="period" value={period} />}
              {from && <input type="hidden" name="from" value={from} />}
              {to && <input type="hidden" name="to" value={to} />}
              <select
                name="user"
                defaultValue={userFilter ?? ""}
                style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--admin-border-strong)", fontSize: "0.8125rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }}
              >
                <option value="">Todos os usuários</option>
                {activityUsers.map((u) => (
                  <option key={u.email} value={u.email}>{u.name}</option>
                ))}
              </select>
              <button
                type="submit"
                style={{ backgroundColor: "#315E9C", color: "white", border: "none", borderRadius: "0.375rem", padding: "0.5rem 0.875rem", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}
              >
                Filtrar
              </button>
            </form>
          </div>

          <Card>
            {activityLogs.length === 0 ? (
              <EmptyState text="Nenhuma atividade registrada ainda." />
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                    {["Quando", "Usuário", "Ação", "Tipo", "Detalhe"].map((h) => (
                      <th key={h} style={{ padding: "0.75rem 1.25rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.map((log) => {
                    const actionInfo = ACTIVITY_ACTION_LABELS[log.action] ?? { label: log.action, color: "var(--admin-muted)" };
                    return (
                      <tr key={log.id} style={{ borderTop: "1px solid var(--admin-border)" }}>
                        <td style={{ padding: "0.75rem 1.25rem", color: "var(--admin-text-secondary)", fontSize: "0.8125rem", whiteSpace: "nowrap" }}>
                          {new Date(log.created_at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })}
                        </td>
                        <td style={{ padding: "0.75rem 1.25rem", fontWeight: 600, color: "var(--admin-text)", fontSize: "0.8125rem" }}>{activityNameByEmail.get(log.user_email) ?? log.user_email}</td>
                        <td style={{ padding: "0.75rem 1.25rem" }}>
                          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: actionInfo.color }}>{actionInfo.label}</span>
                        </td>
                        <td style={{ padding: "0.75rem 1.25rem", color: "var(--admin-text-secondary)", fontSize: "0.8125rem", textTransform: "capitalize" }}>{log.entity_type}</td>
                        <td style={{ padding: "0.75rem 1.25rem", color: "var(--admin-faint)", fontSize: "0.8125rem", maxWidth: "420px" }}>
                          {log.details && log.details.length > 0 ? (
                            <details>
                              <summary
                                style={{
                                  cursor: "pointer",
                                  color: "#315E9C",
                                  fontWeight: 600,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {log.entity_label ?? `${log.details.length} campo${log.details.length === 1 ? "" : "s"} alterado${log.details.length === 1 ? "" : "s"}`}
                              </summary>
                              <div style={{ marginTop: "0.625rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                                {log.details.map((d, i) => (
                                  <div key={i}>
                                    <div style={{ fontSize: "0.6875rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "0.25rem" }}>
                                      {d.field}
                                    </div>
                                    <div style={{ fontSize: "0.8125rem", lineHeight: 1.6, color: "var(--admin-text-secondary)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                                      {renderWordDiff(d.before, d.after)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </details>
                          ) : (
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>{log.entity_label ?? "—"}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </Card>
            </>
          )}
        </>
      ) : tab === "planos" ? (
        <PlanosClient goals={goalsWithProgress} accounts={accountsWithHistory} />
      ) : (
        <>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", gap: "0.25rem", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.625rem", padding: "0.25rem" }}>
          {PERIODS.map((p) => (
            <Link
              key={p.key}
              href={`/admin/documentos/relatorios?period=${p.key}`}
              style={{
                padding: "0.375rem 0.75rem",
                borderRadius: "0.375rem",
                fontSize: "0.8125rem",
                fontWeight: 600,
                textDecoration: "none",
                color: !usingCustomRange && period === p.key ? "white" : "var(--admin-muted)",
                backgroundColor: !usingCustomRange && period === p.key ? "#315E9C" : "transparent",
              }}
            >
              {p.label}
            </Link>
          ))}
        </div>

        <form
          method="get"
          style={{ display: "flex", gap: "0.5rem", alignItems: "center", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "0.625rem", padding: "0.375rem 0.625rem" }}
        >
          {adParam && <input type="hidden" name="ad" value={adParam} />}
          <input
            type="date"
            name="from"
            defaultValue={from ?? ""}
            style={{ border: "1px solid var(--admin-border-strong)", borderRadius: "0.375rem", padding: "0.3rem 0.5rem", fontSize: "0.8125rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }}
          />
          <span style={{ color: "var(--admin-faint)", fontSize: "0.8125rem" }}>até</span>
          <input
            type="date"
            name="to"
            defaultValue={to ?? ""}
            style={{ border: "1px solid var(--admin-border-strong)", borderRadius: "0.375rem", padding: "0.3rem 0.5rem", fontSize: "0.8125rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }}
          />
          <button
            type="submit"
            style={{ backgroundColor: "#315E9C", color: "white", border: "none", borderRadius: "0.375rem", padding: "0.375rem 0.875rem", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}
          >
            Aplicar
          </button>
        </form>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "1.25rem", marginBottom: "1.5rem" }}>
        <StatCard icon={Eye} label="Visualizações de página" value={totalViews.toLocaleString("pt-BR")} color="#315E9C" />
        <StatCard icon={Users} label="Visitantes únicos" value={uniqueVisitors.toLocaleString("pt-BR")} color="#C89A4A" />
        <StatCard icon={MousePointerClick} label="Cliques em anúncios" value={totalClicks.toLocaleString("pt-BR")} color="#FFB703" />
        <StatCard icon={Percent} label="CTR de anúncios" value={`${ctr}%`} color="#315E9C" />
        <StatCard icon={MoveDown} label="Quanto da página é vista, em média" value={avgScrollDepth != null ? `${avgScrollDepth}%` : "—"} color="#C89A4A" />
      </div>

      <Card>
        <div style={{ padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Visualizações ao longo do tempo</h2>
          <ViewsTrendChart data={dailyViews} />
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(420px, 100%), 1fr))", gap: "1.25rem", marginTop: "1.25rem", marginBottom: "1.25rem" }}>
        <Card>
          <div style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Páginas mais acessadas</h2>
            {topPages.length === 0 ? (
              <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Ainda sem dados suficientes neste período.</p>
            ) : (
              topPages.map((p) => (
                <Bar key={p.path} label={p.title} value={p.views} max={maxPageViews} sub={`${p.uniques} únicos`} />
              ))
            )}
          </div>
        </Card>

        <Card>
          <div style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Origem do tráfego</h2>
            {topSources.length === 0 ? (
              <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Ainda sem dados suficientes neste período.</p>
            ) : (
              topSources.map((s) => (
                <Bar key={s.source} label={s.source} value={s.views} max={maxSourceViews} sub={`${s.uniques} únicos`} />
              ))
            )}
          </div>
        </Card>

        <Card>
          <div style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "0.375rem" }}>De onde vem nosso público</h2>
            <p style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginBottom: "1rem" }}>Localização aproximada por IP — sem cookies, sem pedir permissão ao visitante.</p>
            {topLocations.length === 0 ? (
              <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Ainda sem dados suficientes neste período.</p>
            ) : (
              topLocations.map((l) => (
                <Bar key={l.location} label={l.location} value={l.views} max={maxLocationViews} sub={`${l.uniques} únicos`} />
              ))
            )}
          </div>
        </Card>

        <Card>
          <div style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "0.375rem" }}>Desempenho dos anúncios</h2>
            <p style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginBottom: "1rem" }}>Clique num anúncio para ver o gráfico diário.</p>
            {statsByAd.size === 0 ? (
              <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Nenhum anúncio ativo gerou impressões neste período.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                <thead>
                  <tr>
                    {["Anúncio", "Espaço", "Impressões", "Cliques", "CTR"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "0.5rem 0", color: "var(--admin-muted)", fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from(statsByAd.entries()).map(([id, s]) => {
                    const info = adsById.get(id);
                    return (
                      <tr key={id} style={{ borderTop: "1px solid var(--admin-border)" }}>
                        <td style={{ padding: "0.625rem 0" }}>
                          <Link
                            href={`/admin/documentos/relatorios?${new URLSearchParams({ ...rangeQuery, ad: id }).toString()}`}
                            style={{ color: adParam === id ? "#315E9C" : "var(--admin-text)", fontWeight: 700, textDecoration: adParam === id ? "underline" : "none" }}
                          >
                            {info?.title ?? id}
                          </Link>
                        </td>
                        <td style={{ padding: "0.625rem 0", color: "var(--admin-text-secondary)" }}>{info ? (slotLabels.get(info.slot_key) ?? info.slot_key) : "—"}</td>
                        <td style={{ padding: "0.625rem 0", color: "var(--admin-text-secondary)" }}>{s.impressions.toLocaleString("pt-BR")}</td>
                        <td style={{ padding: "0.625rem 0", color: "var(--admin-text-secondary)" }}>{s.clicks.toLocaleString("pt-BR")}</td>
                        <td style={{ padding: "0.625rem 0", color: "var(--admin-faint)" }}>{s.impressions > 0 ? `${((s.clicks / s.impressions) * 100).toFixed(1)}%` : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem" }}>
            <div>
              <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)" }}>Google Search Console</h2>
              <p style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginTop: "0.25rem" }}>
                Busca orgânica do Google — número diferente do tráfego acima, que é todo o site (direto, redes, anúncios etc).
              </p>
            </div>
            {searchConsole?.status === "ok" && (
              <span style={{ fontSize: "0.75rem", color: "var(--admin-faint)", whiteSpace: "nowrap" }}>
                {new Date(`${searchConsole.dateRange.startDate}T00:00:00`).toLocaleDateString("pt-BR")} – {new Date(`${searchConsole.dateRange.endDate}T00:00:00`).toLocaleDateString("pt-BR")}
              </span>
            )}
          </div>

          {!searchConsole || searchConsole.status === "unconfigured" ? (
            <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>
              Integração não configurada — faltam as variáveis de ambiente GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL, GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY e GOOGLE_SEARCH_CONSOLE_SITE_URL.
            </p>
          ) : searchConsole.status === "error" ? (
            <p style={{ color: "#dc2626", fontSize: "0.875rem" }}>Erro ao buscar dados do Search Console: {searchConsole.message}</p>
          ) : (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "1.25rem", marginBottom: "1.5rem" }}>
                <StatCard icon={MousePointerClick} label="Cliques (busca orgânica)" value={searchConsole.totals.clicks.toLocaleString("pt-BR")} color="#315E9C" />
                <StatCard icon={Eye} label="Impressões" value={searchConsole.totals.impressions.toLocaleString("pt-BR")} color="#C89A4A" />
                <StatCard icon={Percent} label="CTR" value={`${(searchConsole.totals.ctr * 100).toFixed(1)}%`} color="#FFB703" />
                <StatCard icon={Target} label="Posição média" value={searchConsole.totals.position.toFixed(1)} color="#315E9C" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "1.5rem" }}>
                <div>
                  <h3 style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.875rem" }}>
                    <Search size={13} style={{ verticalAlign: "-2px", marginRight: "0.375rem" }} /> Consultas mais buscadas
                  </h3>
                  {searchConsole.topQueries.length === 0 ? (
                    <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Sem dados neste período.</p>
                  ) : (
                    searchConsole.topQueries.map((q) => (
                      <Bar key={q.keys[0]} label={q.keys[0]} value={q.clicks} max={searchConsole.topQueries[0].clicks} sub={`${q.impressions.toLocaleString("pt-BR")} impr.`} />
                    ))
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.875rem" }}>Páginas mais buscadas</h3>
                  {searchConsole.topPages.length === 0 ? (
                    <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Sem dados neste período.</p>
                  ) : (
                    searchConsole.topPages.map((p) => (
                      <Bar key={p.keys[0]} label={p.keys[0].replace(/^https?:\/\/[^/]+/, "")} value={p.clicks} max={searchConsole.topPages[0].clicks} sub={`${p.impressions.toLocaleString("pt-BR")} impr.`} />
                    ))
                  )}
                </div>
              </div>

              <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--admin-border)" }}>
                <h3 style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.75rem" }}>
                  Credibilidade do nosso rastreamento (mesmo período)
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "1.25rem", marginBottom: "0.875rem" }}>
                  <StatCard icon={MousePointerClick} label="Cliques Google (Search Console)" value={searchConsole.totals.clicks.toLocaleString("pt-BR")} color="#315E9C" />
                  <StatCard icon={Eye} label="Visitas via Google (nosso rastreamento)" value={googleOrganicViews.toLocaleString("pt-BR")} color="#C89A4A" />
                </div>
                <p style={{ fontSize: "0.75rem", color: "var(--admin-faint)", lineHeight: 1.5 }}>
                  Não existe uma &quot;taxa de assertividade&quot; única entre os dois — são coisas diferentes medidas de dois lados: o Search Console conta cliques no resultado de busca antes de chegar aqui, o nosso conta a visita depois que ela chega. Uma diferença entre os dois números é esperada (bloqueadores de anúncio e navegador com JavaScript desligado nunca disparam nosso rastreamento; alguns navegadores escondem de onde o clique veio, o que aparece como &quot;Direto&quot; em vez de Google aqui) — o que importa é esse gap ficar estável mês a mês, não ser zero. Um gap que cresce de repente é o sinal real de que algo quebrou no rastreamento.
                </p>
              </div>
            </>
          )}
        </div>
      </Card>

      {adDetail && (
        <Card>
          <div style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)" }}>
                Desempenho diário — {adDetail.label}
              </h2>
              <Link
                href={`/admin/documentos/relatorios?${new URLSearchParams(rangeQuery).toString()}`}
                style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--admin-muted)", fontSize: "0.8125rem", textDecoration: "none" }}
              >
                <X size={14} /> Fechar
              </Link>
            </div>
            {adDetail.days.length === 0 ? (
              <p style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Sem eventos registrados neste período.</p>
            ) : (
              <DailyChart days={adDetail.days} />
            )}
          </div>
        </Card>
      )}
        </>
      )}
    </div>
  );
}
