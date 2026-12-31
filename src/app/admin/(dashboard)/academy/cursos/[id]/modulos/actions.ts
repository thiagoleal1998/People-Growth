"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import type { AcademyModule } from "@/types/database.types";

export async function upsertAcademyModule(courseId: string, moduleId: string | null, formData: FormData) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();

  const title_pt = String(formData.get("title_pt") ?? "");
  const payload: Omit<AcademyModule, "id" | "created_at" | "updated_at"> = {
    course_id: courseId,
    title_pt,
    title_en: String(formData.get("title_en") ?? "") || null,
    objectives_pt: String(formData.get("objectives_pt") ?? "") || null,
    objectives_en: String(formData.get("objectives_en") ?? "") || null,
    order: Number(formData.get("order") ?? 0),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const isNew = !moduleId;
  if (moduleId) {
    await client.from("academy_modules").update(payload).eq("id", moduleId);
  } else {
    await client.from("academy_modules").insert(payload);
  }

  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: isNew ? "create" : "update", entityType: "módulo da Academy", entityLabel: title_pt });
  }

  revalidatePath(`/admin/academy/cursos/${courseId}/modulos`);
  redirect(`/admin/academy/cursos/${courseId}/modulos?saved=1`);
}

export async function deleteAcademyModule(courseId: string, moduleId: string) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: mod } = await client.from("academy_modules").select("title_pt").eq("id", moduleId).single();
  await client.from("academy_modules").delete().eq("id", moduleId);
  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "módulo da Academy", entityLabel: mod?.title_pt });
  }
  revalidatePath(`/admin/academy/cursos/${courseId}/modulos`);
}
