"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, requireFounder } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import type { InternalDocument } from "@/types/database.types";

export async function createAta(title: string, content: string, documentDate: string | null): Promise<InternalDocument> {
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  if (!cleanTitle || !cleanContent) throw new Error("Preencha o título e o conteúdo.");

  const actor = await getCurrentProfile();
  await requireFounder(actor);
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data, error } = await client
    .from("documents")
    .insert({ category: "ata", title: cleanTitle, content: cleanContent, document_date: documentDate || null })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (actor) await logActivity({ userId: actor.id, userEmail: actor.email, action: "create", entityType: "ata", entityLabel: cleanTitle });

  revalidatePath("/admin/documentos/atas");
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

  revalidatePath("/admin/documentos/atas");
}

export async function deleteAta(id: string, title: string): Promise<void> {
  const actor = await getCurrentProfile();
  await requireFounder(actor);
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("documents").delete().eq("id", id);
  if (error) throw new Error(error.message);

  if (actor) await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "ata", entityLabel: title });

  revalidatePath("/admin/documentos/atas");
}
