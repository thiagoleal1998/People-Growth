"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import type { AiLabPrompt } from "@/types/database.types";

export async function upsertAiLabPrompt(id: string | null, formData: FormData) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();

  const title_pt = String(formData.get("title_pt") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const tagsRaw = String(formData.get("tags") ?? "");

  const payload: Omit<AiLabPrompt, "id" | "created_at" | "updated_at"> = {
    slug: slugInput || slugify(title_pt, { lower: true, strict: true }),
    category: String(formData.get("category") ?? ""),
    title_pt,
    title_en: String(formData.get("title_en") ?? "") || null,
    body_pt: String(formData.get("body_pt") ?? ""),
    body_en: String(formData.get("body_en") ?? "") || null,
    use_case_pt: String(formData.get("use_case_pt") ?? "") || null,
    use_case_en: String(formData.get("use_case_en") ?? "") || null,
    tags: tagsRaw ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean) : [],
    compatible_tool: String(formData.get("compatible_tool") ?? "") || null,
    status: (String(formData.get("status") ?? "draft")) as AiLabPrompt["status"],
    order: Number(formData.get("order") ?? 0),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const isNew = !id;
  if (id) {
    await client.from("ai_lab_prompts").update(payload).eq("id", id);
  } else {
    await client.from("ai_lab_prompts").insert(payload);
  }

  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: isNew ? "create" : "update", entityType: "prompt do AI Lab", entityLabel: title_pt });
  }

  revalidatePath("/admin/laboratorio-ia/prompts");
  redirect("/admin/laboratorio-ia/prompts?saved=1");
}

export async function deleteAiLabPrompt(id: string) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: prompt } = await client.from("ai_lab_prompts").select("title_pt").eq("id", id).single();
  await client.from("ai_lab_prompts").delete().eq("id", id);
  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "prompt do AI Lab", entityLabel: prompt?.title_pt });
  }
  revalidatePath("/admin/laboratorio-ia/prompts");
}
