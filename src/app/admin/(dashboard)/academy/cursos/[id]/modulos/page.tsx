import { notFound } from "next/navigation";
import Link from "next/link";
import { Plus, Edit, ListChecks } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, PrimaryLinkButton, Card, EmptyState, ConfirmDeleteButton } from "@/components/admin/ui";
import { SavedToast } from "@/components/admin/SavedToast";
import { deleteAcademyModule } from "./actions";
import type { AcademyCourse, AcademyModule } from "@/types/database.types";

export default async function AcademyModulesPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id: courseId } = await params;
  const { saved } = await searchParams;
  const supabase = await createClient();
  const client = supabase as any;

  const { data: course } = await client.from("academy_courses").select("*").eq("id", courseId).maybeSingle();
  if (!course) notFound();
  const { data } = await client.from("academy_modules").select("*").eq("course_id", courseId).order("order");
  const modules = (data ?? []) as AcademyModule[];

  return (
    <div>
      <SavedToast show={saved === "1"} />
      <div style={{ marginBottom: "1.5rem" }}>
        <Link href="/admin/academy/cursos" style={{ color: "var(--admin-muted)", fontSize: "0.875rem", textDecoration: "none" }}>
          &larr; Voltar
        </Link>
      </div>
      <PageHeader
        title={`Módulos — ${(course as AcademyCourse).title_pt}`}
        subtitle={`${modules.length} módulo${modules.length === 1 ? "" : "s"}`}
        action={<PrimaryLinkButton href={`/admin/academy/cursos/${courseId}/modulos/novo`}><Plus size={16} /> Novo módulo</PrimaryLinkButton>}
      />

      <Card>
        {modules.length === 0 ? (
          <EmptyState text="Nenhum módulo cadastrado." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                {["Ordem", "Título", ""].map((h) => (
                  <th key={h} style={{ padding: "0.75rem 1.25rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((m) => (
                <tr key={m.id} style={{ borderTop: "1px solid var(--admin-border)" }}>
                  <td style={{ padding: "0.875rem 1.25rem", color: "var(--admin-muted)", fontSize: "0.875rem" }}>{m.order}</td>
                  <td style={{ padding: "0.875rem 1.25rem", fontWeight: 600, color: "var(--admin-text)", fontSize: "0.875rem" }}>{m.title_pt}</td>
                  <td style={{ padding: "0.875rem 1.25rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <Link href={`/admin/academy/cursos/${courseId}/modulos/${m.id}/aulas`} style={{ padding: "0.375rem", color: "#315E9C", borderRadius: "0.375rem" }} title="Aulas"><ListChecks size={15} /></Link>
                      <Link href={`/admin/academy/cursos/${courseId}/modulos/${m.id}`} style={{ padding: "0.375rem", color: "#315E9C", borderRadius: "0.375rem" }} title="Editar"><Edit size={15} /></Link>
                      <ConfirmDeleteButton confirmText={`Excluir o módulo "${m.title_pt}"? Isso apaga todas as aulas e perguntas de quiz dele.`} onDelete={deleteAcademyModule.bind(null, courseId, m.id)} />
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
