import { createClient } from "@/lib/supabase/server";
import { PageHeader, Card, EmptyState } from "@/components/admin/ui";
import { FESTINA_TOOLS } from "@/lib/festina-tools/registry";

// Conta "PDFs gerados" (não visitas — essas já aparecem em Relatórios via
// page_views, ver src/components/Analytics.tsx) por ferramenta, nos
// últimos 7 e 30 dias — a métrica de "tarefas concluídas" do pitch do
// Festina Tools. Nenhum dado pessoal aqui: festina_tools_pdf_events só
// guarda slug/locale/data (ver migração 121).
export default async function FestinaToolsAdminPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  // eslint-disable-next-line react-hooks/purity -- Server Component, não renderização de cliente
  const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await client.from("festina_tools_pdf_events").select("tool_slug, created_at").gte("created_at", since30);

  const events = (data ?? []) as { tool_slug: string; created_at: string }[];
  // eslint-disable-next-line react-hooks/purity -- Server Component, não renderização de cliente
  const since7 = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const statsBySlug = new Map<string, { last7: number; last30: number }>();
  for (const e of events) {
    const s = statsBySlug.get(e.tool_slug) ?? { last7: 0, last30: 0 };
    s.last30++;
    if (new Date(e.created_at).getTime() >= since7) s.last7++;
    statsBySlug.set(e.tool_slug, s);
  }

  return (
    <div>
      <PageHeader title="Festina Tools" subtitle="PDFs gerados nas 3 ferramentas do piloto, últimos 30 dias." />
      <Card>
        {events.length === 0 ? (
          <EmptyState text="Nenhum PDF gerado ainda nos últimos 30 dias." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                <th style={{ textAlign: "left", padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "var(--admin-muted)" }}>Ferramenta</th>
                <th style={{ textAlign: "right", padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "var(--admin-muted)" }}>Últimos 7 dias</th>
                <th style={{ textAlign: "right", padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "var(--admin-muted)" }}>Últimos 30 dias</th>
              </tr>
            </thead>
            <tbody>
              {FESTINA_TOOLS.map((tool) => {
                const s = statsBySlug.get(tool.slug) ?? { last7: 0, last30: 0 };
                return (
                  <tr key={tool.slug} style={{ borderTop: "1px solid var(--admin-border)" }}>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.875rem", color: "var(--admin-text)", fontWeight: 600 }}>{tool.slug}</td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.875rem", color: "var(--admin-text)", textAlign: "right" }}>{s.last7}</td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.875rem", color: "var(--admin-text)", textAlign: "right" }}>{s.last30}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
