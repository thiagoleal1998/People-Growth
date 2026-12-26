"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, requireFounder } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import { createTasksForAtaActivities } from "@/lib/documents-task-sync";
import type { InternalDocument, DocumentTask } from "@/types/database.types";

export type NewAtaActivityInput = {
  title: string;
  descricao: string;
  prazo: string | null;
  responsaveis: { id: string; name: string }[];
};

function formatAtaContent(dateLabel: string | null, activities: NewAtaActivityInput[]): string {
  const rows = activities
    .map((a, i) => {
      const parts = [`${i + 1}. ${a.title}`];
      if (a.responsaveis.length) parts.push(`   Responsável: ${a.responsaveis.map((r) => r.name).join(", ")}`);
      if (a.descricao) parts.push(`   Descrição: ${a.descricao}`);
      if (a.prazo) parts.push(`   Prazo: ${a.prazo}`);
      return parts.join("\n");
    })
    .join("\n\n");
  return [dateLabel ? `Ata de reunião — ${dateLabel}` : "Ata de reunião", rows].filter(Boolean).join("\n\n");
}

export async function createAta(title: string, documentDate: string | null, activities: NewAtaActivityInput[]): Promise<InternalDocument> {
  const cleanTitle = title.trim();
  const cleanActivities = activities.map((a) => ({ ...a, title: a.title.trim(), descricao: a.descricao.trim() })).filter((a) => a.title);
  if (!cleanTitle || cleanActivities.length === 0) throw new Error("Preencha o título e pelo menos uma atividade.");

  const actor = await getCurrentProfile();
  await requireFounder(actor);
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const tasks: DocumentTask[] = cleanActivities.map((a, i) => ({
    section: "topicos",
    number: i + 1,
    title: a.title,
    responsavel: a.responsaveis.length ? a.responsaveis.map((r) => r.name).join(", ") : null,
    anotacoes: a.descricao || null,
    prazo: a.prazo,
    acoes: [],
    status: "Não iniciado",
  }));

  const { data, error } = await client
    .from("documents")
    .insert({
      category: "ata",
      title: cleanTitle,
      content: formatAtaContent(documentDate, cleanActivities),
      tasks,
      document_date: documentDate || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!actor) throw new Error("Não autenticado.");

  await createTasksForAtaActivities(
    client,
    cleanActivities.map((a) => ({ title: a.title, descricao: a.descricao, prazo: a.prazo, responsavelIds: a.responsaveis.map((r) => r.id) })),
    actor.id
  );

  await logActivity({ userId: actor.id, userEmail: actor.email, action: "create", entityType: "ata", entityLabel: cleanTitle });

  revalidatePath("/admin/documentos");
  revalidatePath("/admin/tarefas");
  revalidatePath("/equipe/tarefas");
  return data as InternalDocument;
}

export async function updateAta(id: string, title: string, content: string, documentDate: string | null): Promise<void> {
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  if (!cleanTitle || !cleanContent) throw new Error("Preencha o título e o conteúdo.");

  const actor = await getCurrentProfile();
  await requireFounder(actor);
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { error } = await client
    .from("documents")
    .update({ title: cleanTitle, content: cleanContent, document_date: documentDate || null, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);

  if (actor) await logActivity({ userId: actor.id, userEmail: actor.email, action: "update", entityType: "ata", entityLabel: cleanTitle });

  revalidatePath("/admin/documentos");
}

export async function deleteAta(id: string, title: string): Promise<void> {
  const actor = await getCurrentProfile();
  await requireFounder(actor);
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("documents").delete().eq("id", id);
  if (error) throw new Error(error.message);

  if (actor) await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "ata", entityLabel: title });

  revalidatePath("/admin/documentos");
}
