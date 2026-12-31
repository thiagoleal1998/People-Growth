import Link from "next/link";
import { Plus, Edit, Layers } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, PrimaryLinkButton, Card, EmptyState, Badge, ConfirmDeleteButton } from "@/components/admin/ui";
import { SavedToast } from "@/components/admin/SavedToast";
import { deleteAcademyCourse } from "./actions";
import type { AcademyCourse } from "@/types/database.types";

const STATUS_LABEL: Record<AcademyCourse["status"], string> = { draft: "Rascunho", coming_soon: "Em breve", active: "Ativo" };
const STATUS_TONE: Record<AcademyCourse["status"], "success" | "neutral" | "warning"> = { draft: "neutral", coming_soon: "warning", active: "success" };

export default async function AcademyCoursesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("academy_courses").select("*").order("order");
  const items = (data ?? []) as AcademyCourse[];

  return (
    <div>
      <SavedToast show={saved === "1"} />
      <PageHeader
        title="Cursos da Festina Academy"
        subtitle={`${items.length} curso${items.length === 1 ? "" : "s"}`}
        action={<PrimaryLinkButton href="/admin/academy/cursos/novo"><Plus size={16} /> Novo curso</PrimaryLinkButton>}
      />

      <Card>
        {items.length === 0 ? (
          <EmptyState text="Nenhum curso cadastrado." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                {["Título", "Categoria", "Status", ""].map((h) => (
                  <th key={h} style={{ padding: "0.75rem 1.25rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id} style={{ borderTop: "1px solid var(--admin-border)" }}>
                  <td style={{ padding: "0.875rem 1.25rem", fontWeight: 600, color: "var(--admin-text)", fontSize: "0.875rem" }}>{c.title_pt}</td>
                  <td style={{ padding: "0.875rem 1.25rem", color: "var(--admin-muted)", fontSize: "0.875rem" }}>{c.category}</td>
                  <td style={{ padding: "0.875rem 1.25rem" }}>
                    <Badge tone={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</Badge>
                  </td>
                  <td style={{ padding: "0.875rem 1.25rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <Link href={`/admin/academy/cursos/${c.id}/modulos`} style={{ padding: "0.375rem", color: "#315E9C", borderRadius: "0.375rem" }} title="Módulos e aulas"><Layers size={15} /></Link>
                      <Link href={`/admin/academy/cursos/${c.id}`} style={{ padding: "0.375rem", color: "#315E9C", borderRadius: "0.375rem" }} title="Editar"><Edit size={15} /></Link>
                      <ConfirmDeleteButton confirmText={`Excluir o curso "${c.title_pt}"? Isso apaga todos os módulos, aulas e perguntas de quiz dele.`} onDelete={deleteAcademyCourse.bind(null, c.id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
