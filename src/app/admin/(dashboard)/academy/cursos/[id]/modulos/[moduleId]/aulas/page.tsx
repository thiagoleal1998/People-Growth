import { notFound } from "next/navigation";
import Link from "next/link";
import { Plus, Edit } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, PrimaryLinkButton, Card, EmptyState, Badge, ConfirmDeleteButton } from "@/components/admin/ui";
import { SavedToast } from "@/components/admin/SavedToast";
import { deleteAcademyLesson } from "./actions";
import type { AcademyLesson, AcademyModule } from "@/types/database.types";

export default async function AcademyLessonsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; moduleId: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id: courseId, moduleId } = await params;
  const { saved } = await searchParams;
  const supabase = await createClient();
  const client = supabase as any;

  const { data: mod } = await client.from("academy_modules").select("*").eq("id", moduleId).maybeSingle();
  if (!mod) notFound();
  const { data } = await client.from("academy_lessons").select("*").eq("module_id", moduleId).order("order");
  const lessons = (data ?? []) as AcademyLesson[];

  return (
    <div>
      <SavedToast show={saved === "1"} />
      <div style={{ marginBottom: "1.5rem" }}>
        <Link href={`/admin/academy/cursos/${courseId}/modulos`} style={{ color: "var(--admin-muted)", fontSize: "0.875rem", textDecoration: "none" }}>
          &larr; Voltar
        </Link>
      </div>
      <PageHeader
        title={`Aulas — ${(mod as AcademyModule).title_pt}`}
        subtitle={`${lessons.length} aula${lessons.length === 1 ? "" : "s"}`}
        action={<PrimaryLinkButton href={`/admin/academy/cursos/${courseId}/modulos/${moduleId}/aulas/novo`}><Plus size={16} /> Nova aula</PrimaryLinkButton>}
      />

      <Card>
        {lessons.length === 0 ? (
          <EmptyState text="Nenhuma aula cadastrada." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--admin-surface-alt)" }}>
                {["Ordem", "Título", "Status", ""].map((h) => (
                  <th key={h} style={{ padding: "0.75rem 1.25rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lessons.map((l) => (
                <tr key={l.id} style={{ borderTop: "1px solid var(--admin-border)" }}>
                  <td style={{ padding: "0.875rem 1.25rem", color: "var(--admin-muted)", fontSize: "0.875rem" }}>{l.order}</td>
                  <td style={{ padding: "0.875rem 1.25rem", fontWeight: 600, color: "var(--admin-text)", fontSize: "0.875rem" }}>{l.title_pt}</td>
                  <td style={{ padding: "0.875rem 1.25rem" }}>
                    <Badge tone={l.status === "published" ? "success" : "neutral"}>{l.status === "published" ? "Publicada" : "Rascunho"}</Badge>
                  </td>
                  <td style={{ padding: "0.875rem 1.25rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <Link href={`/admin/academy/cursos/${courseId}/modulos/${moduleId}/aulas/${l.id}`} style={{ padding: "0.375rem", color: "#315E9C", borderRadius: "0.375rem" }} title="Editar"><Edit size={15} /></Link>
                      <ConfirmDeleteButton confirmText={`Excluir a aula "${l.title_pt}"? Isso apaga as perguntas de quiz dela.`} onDelete={deleteAcademyLesson.bind(null, courseId, moduleId, l.id)} />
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
