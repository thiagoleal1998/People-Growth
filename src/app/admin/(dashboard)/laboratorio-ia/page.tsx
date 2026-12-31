import { createClient } from "@/lib/supabase/server";
import { PageHeader, Card, EmptyState, PrimaryLinkButton } from "@/components/admin/ui";
import { AI_LAB_TOOLS } from "@/lib/ai-lab/registry";

// Mesmo molde de /admin/festina-tools, generalizado para mais de um tipo
// de evento por ferramenta (ver migração 122: "completed"/"prompt_copied"/
// "exported"/"lead_submitted") — cada ferramenta do AI Lab tem uma ação de
// "conclusão" diferente (diagnóstico concluído, prompt copiado, PDF
// exportado), ao contrário do Festina Tools, que só tem "PDF gerado".
export default async function AiLabAdminPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  // eslint-disable-next-line react-hooks/purity -- Server Component, não renderização de cliente
  const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await client.from("ai_lab_tool_events").select("tool_slug, event_type, created_at").gte("created_at", since30);

  const events = (data ?? []) as { tool_slug: string; event_type: string; created_at: string }[];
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
      <PageHeader
        title="Festina AI Lab"
        subtitle="Eventos de uso (conclusões, prompts copiados, PDFs exportados, leads) nas 4 ferramentas, últimos 30 dias."
        action={<PrimaryLinkButton href="/admin/laboratorio-ia/prompts">Biblioteca de Prompts</PrimaryLinkButton>}
      />
      <Card>
        {events.length === 0 ? (
          <EmptyState text="Nenhum evento registrado ainda nos últimos 30 dias." />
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
              {AI_LAB_TOOLS.map((tool) => {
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
