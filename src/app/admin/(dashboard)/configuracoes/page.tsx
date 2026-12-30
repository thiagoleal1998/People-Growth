import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { SavedToast } from "@/components/admin/SavedToast";
import { ConfiguracoesTabs } from "./ConfiguracoesTabs";
import { updateSeoConfig } from "../seo/actions";
import { ADMIN_MENU_DEFAULTS, COLUMNIST_MENU_DEFAULTS, applyMenuOverrides, isMenuGroup, type MenuOverride } from "@/lib/menu-registry";
import { formatName, getGovernorRace, getPresidentRace, INCUMBENT_SEEKING_REELECTION, raceStatus, UF_IN_RUNOFF, UF_OPTIONS, type TseRace } from "@/lib/tse";
import type { MenuEditorItem } from "./MenuEditor";
import type { Category, NotificationTemplate } from "@/types/database.types";
import type { ElectionStatusRow } from "./ConfiguracoesTabs";
import type { SeoIntelligenceRun, SeoIntelligenceIssue } from "../seo/SeoIntelligencePanel";

type SiteConfigRow = { key: string; value: string | null };

// Read-only status for the "Eleições 2026" tab — there's nothing to configure
// here (round detection is automatic, see lib/tse.ts), just a way to see at a
// glance which races are currently in a 2nd round without opening the site.
function electionRow(label: string, race: TseRace | null): ElectionStatusRow | null {
  if (!race) return null;
  const status = raceStatus(race, true);
  const statusText =
    status.kind === "elected"
      ? `${status.names.length > 1 ? "Eleitos" : status.names[0] === INCUMBENT_SEEKING_REELECTION ? "Reeleito(a)" : "Eleito(a)"}: ${status.names.map(formatName).join(" e ")}`
      : status.kind === "runoff"
        ? `Segundo turno: ${status.names.map(formatName).join(" x ")}`
        : race.round === 2
          ? "Segundo turno em apuração"
          : "Apuração em andamento";
  return { label, round: race.round, statusText, sectionsPct: race.sectionsPct };
}

export default async function ConfiguracoesPage({ searchParams }: { searchParams: Promise<{ saved?: string; logoError?: string; faviconError?: string; logoDocumentError?: string; tab?: string }> }) {
  const { saved, logoError, faviconError, logoDocumentError, tab } = await searchParams;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const [{ data }, { data: categoriesData }, { data: articlesData }, { data: extraCategoriesData }, { data: adminMenuOverrides }, { data: columnistMenuOverrides }, { data: notificationTemplatesData }, { data: seoRunsData }] = await Promise.all([
    client.from("site_config").select("*") as Promise<{ data: SiteConfigRow[] | null }>,
    client.from("categories").select("*").order("name_pt"),
    client.from("articles").select("id, category_id"),
    client.from("article_categories").select("article_id, category_id"),
    client.from("menu_items").select("id,label,sort_order").eq("panel", "admin"),
    client.from("menu_items").select("id,label,sort_order").eq("panel", "colunista"),
    // Table doesn't exist until migration 067 runs — tolerate the error
    // (data comes back null, not a thrown rejection) so the rest of the
    // Configurações page still loads fine in the meantime.
    client.from("notification_templates").select("*").order("key"),
    // Same tolerance — doesn't exist until migration 118 runs.
    client.from("seo_intelligence_runs").select("*").order("started_at", { ascending: false }).limit(10),
  ]);
  type SeoRunDbRow = {
    id: string;
    started_at: string;
    finished_at: string | null;
    status: "running" | "completed" | "failed";
    trigger_type: "manual" | "scheduled";
    pages_checked: number;
    issues_found: number;
    error_message: string | null;
  };
  const seoRuns = (seoRunsData ?? []) as SeoRunDbRow[];
  const { data: seoIssuesData } =
    seoRuns.length > 0
      ? await client.from("seo_intelligence_issues").select("run_id,page_url,issue_type,severity,description").in("run_id", seoRuns.map((r) => r.id))
      : { data: null };
  const seoIssuesByRun = new Map<string, SeoIntelligenceIssue[]>();
  for (const row of (seoIssuesData ?? []) as { run_id: string; page_url: string; issue_type: string; severity: string; description: string }[]) {
    const issue: SeoIntelligenceIssue = {
      pageUrl: row.page_url,
      issueType: row.issue_type as SeoIntelligenceIssue["issueType"],
      severity: row.severity as SeoIntelligenceIssue["severity"],
      description: row.description,
    };
    const existing = seoIssuesByRun.get(row.run_id);
    if (existing) existing.push(issue);
    else seoIssuesByRun.set(row.run_id, [issue]);
  }
  const recentSeoIntelligenceRuns: SeoIntelligenceRun[] = seoRuns.map((row) => ({
    id: row.id,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    status: row.status,
    triggerType: row.trigger_type,
    pagesChecked: row.pages_checked,
    issuesFound: row.issues_found,
    errorMessage: row.error_message,
  }));
  const seoIntelligenceIssuesByRun = Object.fromEntries(seoIssuesByRun);
  const values = Object.fromEntries((data ?? []).map((row) => [row.key, row.value ?? ""]));
  const categories = (categoriesData ?? []) as Category[];
  const notificationTemplates = (notificationTemplatesData ?? []) as NotificationTemplate[];

  // Flattened to top-level rows for the editor — a group (Marketing) shows
  // as one reorderable/renamable row; its own children keep their built-in
  // order, out of scope for this editor (see menu-registry.ts).
  const adminMenu = applyMenuOverrides(ADMIN_MENU_DEFAULTS, (adminMenuOverrides ?? []) as MenuOverride[]);
  const columnistMenu = applyMenuOverrides(COLUMNIST_MENU_DEFAULTS, (columnistMenuOverrides ?? []) as MenuOverride[]);
  const adminMenuItems: MenuEditorItem[] = adminMenu.map((item) => ({ id: item.id, label: item.label, href: isMenuGroup(item) ? undefined : item.href }));
  const columnistMenuItems: MenuEditorItem[] = columnistMenu.map((item) => ({ id: item.id, label: item.label, href: item.href }));

  // How many articles sit under each category — shown so deleting one isn't a
  // guess, and counting both an article's primary category and any additional
  // ones, same as the public category pages. Every article counts here, not
  // only published ones, since this is about what a delete would affect.
  const articleCounts: Record<string, number> = {};
  const counted = new Map<string, Set<string>>();
  const bump = (categoryId: string, articleId: string) => {
    if (!counted.has(categoryId)) counted.set(categoryId, new Set());
    counted.get(categoryId)!.add(articleId);
  };
  for (const article of (articlesData ?? []) as { id: string; category_id: string | null }[]) {
    if (article.category_id) bump(article.category_id, article.id);
  }
  for (const row of (extraCategoriesData ?? []) as { article_id: string; category_id: string }[]) {
    bump(row.category_id, row.article_id);
  }
  for (const [categoryId, ids] of counted) articleCounts[categoryId] = ids.size;

  const [presidentRace, ...governorRaces] = await Promise.all([getPresidentRace(), ...UF_IN_RUNOFF.map((uf) => getGovernorRace(uf))]);
  const electionsStatus: ElectionStatusRow[] = [
    electionRow("Presidente", presidentRace),
    ...governorRaces.map((race, i) => electionRow(`Governador — ${UF_OPTIONS.find((o) => o.code === UF_IN_RUNOFF[i])?.name ?? UF_IN_RUNOFF[i]}`, race)),
  ].filter((row): row is ElectionStatusRow => row !== null);

  return (
    <div>
      <SavedToast show={saved === "1"} />
      <PageHeader title="Configurações" subtitle="Identidade visual, contato e conteúdo exibido no site público" />

      <ConfiguracoesTabs
        values={values}
        categories={categories}
        articleCounts={articleCounts}
        notificationTemplates={notificationTemplates}
        logoError={logoError}
        faviconError={faviconError}
        logoDocumentError={logoDocumentError}
        initialTab={tab}
        updateSeoConfigAction={updateSeoConfig}
        siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br"}
        adminMenuItems={adminMenuItems}
        columnistMenuItems={columnistMenuItems}
        electionsStatus={electionsStatus}
        recentSeoIntelligenceRuns={recentSeoIntelligenceRuns}
        seoIntelligenceIssuesByRun={seoIntelligenceIssuesByRun}
      />
    </div>
  );
}
