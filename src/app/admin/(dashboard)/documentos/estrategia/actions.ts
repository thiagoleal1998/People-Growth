"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, requireFounder } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import type { InternalDocument } from "@/types/database.types";

export async function createEstrategiaDoc(title: string, content: string): Promise<InternalDocument> {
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
    .insert({ category: "estrategia", title: cleanTitle, content: cleanContent })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (actor) await logActivity({ userId: actor.id, userEmail: actor.email, action: "create", entityType: "documento_estrategia", entityLabel: cleanTitle });

  revalidatePath("/admin/documentos/estrategia");
  return data as InternalDocument;
}

export async function updateEstrategiaDoc(id: string, title: string, content: string): Promise<void> {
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
    .update({ title: cleanTitle, content: cleanContent, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);

  if (actor) await logActivity({ userId: actor.id, userEmail: actor.email, action: "update", entityType: "documento_estrategia", entityLabel: cleanTitle });

  revalidatePath("/admin/documentos/estrategia");
}

export async function deleteEstrategiaDoc(id: string, title: string): Promise<void> {
  const actor = await getCurrentProfile();
  await requireFounder(actor);
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("documents").delete().eq("id", id);
  if (error) throw new Error(error.message);

  if (actor) await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "documento_estrategia", entityLabel: title });

  revalidatePath("/admin/documentos/estrategia");
}
