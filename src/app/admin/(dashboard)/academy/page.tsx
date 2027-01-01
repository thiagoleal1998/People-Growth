import { createClient } from "@/lib/supabase/server";
import { PageHeader, Card, EmptyState, PrimaryLinkButton } from "@/components/admin/ui";
import type { AcademyCourse } from "@/types/database.types";

export default async function AcademyAdminPage() {
  const supabase = await createClient();
  const client = supabase as any;

  // eslint-disable-next-line react-hooks/purity -- Server Component, não renderização de cliente
  const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [{ data: coursesData }, { data: eventsData }] = await Promise.all([
    client.from("academy_courses").select("slug, title_pt, status").order("order"),
    client.from("academy_events").select("course_slug, event_type, created_at").gte("created_at", since30),
  ]);

  const courses = (coursesData ?? []) as Pick<AcademyCourse, "slug" | "title_pt" | "status">[];
  const events = (eventsData ?? []) as { course_slug: string; event_type: string; created_at: string }[];
  // eslint-disable-next-line react-hooks/purity -- Server Component, não renderização de cliente
  const since7 = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const statsBySlug = new Map<string, { last7: number; last30: number }>();
  for (const e of events) {
    const s = statsBySlug.get(e.course_slug) ?? { last7: 0, last30: 0 };
    s.last30++;
    if (new Date(e.created_at).getTime() >= since7) s.last7++;
    statsBySlug.set(e.course_slug, s);
  }

  return (
    <div>
      <PageHeader
        title="Festina Academy"
        subtitle="Eventos de uso (visualizações, início, aulas/quiz concluídos, leads) por curso, últimos 30 dias."
        action={
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <PrimaryLinkButton href="/admin/academy/certificados">Certificados</PrimaryLinkButton>
            <PrimaryLinkButton href="/admin/academy/cursos">Gerenciar cursos</PrimaryLinkButton>
          </div>
        }
      />
      <Card>
        {courses.length === 0 ? (
          <EmptyState text="Nenhum curso cadastrado ainda." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                <th style={{ textAlign: "left", padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "var(--admin-muted)" }}>Curso</th>
                <th style={{ textAlign: "left", padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "var(--admin-muted)" }}>Status</th>
                <th style={{ textAlign: "right", padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "var(--admin-muted)" }}>Últimos 7 dias</th>
                <th style={{ textAlign: "right", padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "var(--admin-muted)" }}>Últimos 30 dias</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => {
                const s = statsBySlug.get(c.slug) ?? { last7: 0, last30: 0 };
                return (
                  <tr key={c.slug} style={{ borderTop: "1px solid var(--admin-border)" }}>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.875rem", color: "var(--admin-text)", fontWeight: 600 }}>{c.title_pt}</td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.875rem", color: "var(--admin-muted)" }}>{c.status}</td>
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
