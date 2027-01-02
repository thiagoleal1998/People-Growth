"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import type { AcademyCourse } from "@/types/database.types";

export async function upsertAcademyCourse(id: string | null, formData: FormData) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();

  const title_pt = String(formData.get("title_pt") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const estimatedHoursRaw = String(formData.get("estimated_hours") ?? "").trim();
  const reviewedAtRaw = String(formData.get("reviewed_at") ?? "").trim();
  const instructorColumnistIdRaw = String(formData.get("instructor_columnist_id") ?? "").trim();
  const minQuizScoreRaw = String(formData.get("certificate_min_quiz_score") ?? "").trim();

  const payload: Omit<AcademyCourse, "id" | "created_at" | "updated_at"> = {
    slug: slugInput || slugify(title_pt, { lower: true, strict: true }),
    title_pt,
    title_en: String(formData.get("title_en") ?? "") || null,
    subtitle_pt: String(formData.get("subtitle_pt") ?? "") || null,
    subtitle_en: String(formData.get("subtitle_en") ?? "") || null,
    description_pt: String(formData.get("description_pt") ?? "") || null,
    description_en: String(formData.get("description_en") ?? "") || null,
    category: String(formData.get("category") ?? ""),
    level: (String(formData.get("level") ?? "beginner")) as AcademyCourse["level"],
    objectives_pt: String(formData.get("objectives_pt") ?? "") || null,
    objectives_en: String(formData.get("objectives_en") ?? "") || null,
    audience_pt: String(formData.get("audience_pt") ?? "") || null,
    audience_en: String(formData.get("audience_en") ?? "") || null,
    prerequisites_pt: String(formData.get("prerequisites_pt") ?? "") || null,
    prerequisites_en: String(formData.get("prerequisites_en") ?? "") || null,
    estimated_hours: estimatedHoursRaw ? Number(estimatedHoursRaw) : null,
    author_pt: String(formData.get("author_pt") ?? "") || null,
    author_en: String(formData.get("author_en") ?? "") || null,
    reviewed_at: reviewedAtRaw || null,
    cover_image: String(formData.get("cover_image") ?? "") || null,
    status: (String(formData.get("status") ?? "draft")) as AcademyCourse["status"],
    order: Number(formData.get("order") ?? 0),
    instructor_columnist_id: instructorColumnistIdRaw || null,
    certificate_min_quiz_score: minQuizScoreRaw ? Number(minQuizScoreRaw) : 70,
    ai_usage: formData.get("ai_used") === "yes" ? formData.getAll("ai_usage").map((value) => String(value)) : [],
  };

  const client = supabase as any;
  const isNew = !id;
  if (id) {
    await client.from("academy_courses").update(payload).eq("id", id);
  } else {
    await client.from("academy_courses").insert(payload);
  }

  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: isNew ? "create" : "update", entityType: "curso da Academy", entityLabel: title_pt });
  }

  revalidatePath("/admin/academy/cursos");
  redirect("/admin/academy/cursos?saved=1");
}

export async function deleteAcademyCourse(id: string) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();
  const client = supabase as any;
  const { data: course } = await client.from("academy_courses").select("title_pt").eq("id", id).single();
  await client.from("academy_courses").delete().eq("id", id);
  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "curso da Academy", entityLabel: course?.title_pt });
  }
  revalidatePath("/admin/academy/cursos");
}
