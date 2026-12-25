function parseDateParam(value: string | null, timeSuffix: string): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T${timeSuffix}`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// Same period/from/to -> since/until resolution used by the Relatórios page
// and both export routes (Excel, Word) — ?from/?to win over ?period when set.
export function parseReportDateRange(searchParams: URLSearchParams): { since: string | null; until: string | null } {
  const period = searchParams.get("period") ?? "30";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const validFrom = parseDateParam(from, "00:00:00");
  const validTo = parseDateParam(to, "23:59:59");
  const usingCustomRange = Boolean(validFrom || validTo);

  if (usingCustomRange) return { since: validFrom, until: validTo };

  const days = period === "all" ? null : Number(period) || 30;
  const since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString() : null;
  return { since, until: null };
}
