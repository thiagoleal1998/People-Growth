"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import type { AcademyCertificateTemplate } from "@/types/database.types";

export async function updateCertificateTemplate(id: string, formData: FormData) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();
  const client = supabase as any;

  const payload: Partial<Omit<AcademyCertificateTemplate, "id" | "kind" | "created_at" | "updated_at">> = {
    title_pt: String(formData.get("title_pt") ?? ""),
    title_en: String(formData.get("title_en") ?? "") || null,
    body_pt: String(formData.get("body_pt") ?? ""),
    body_en: String(formData.get("body_en") ?? "") || null,
    accent_color: String(formData.get("accent_color") ?? "#315E9C"),
    ccao_label_pt: String(formData.get("ccao_label_pt") ?? "") || null,
    ccao_label_en: String(formData.get("ccao_label_en") ?? "") || null,
  };

  await client.from("academy_certificate_templates").update(payload).eq("id", id);

  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: "update", entityType: "modelo de certificado da Academy", entityLabel: payload.title_pt });
  }

  revalidatePath("/admin/academy/certificados");
}
