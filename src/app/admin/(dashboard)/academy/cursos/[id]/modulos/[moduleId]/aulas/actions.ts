"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";
import type { AcademyLesson, AcademyMaterial, AcademyQuizQuestion, AcademyQuizOption } from "@/types/database.types";

function parseMaterials(raw: string): AcademyMaterial[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((p) => p.trim());
      if (parts.length >= 3) return { label_pt: parts[0], label_en: parts[1] || null, url: parts[2] };
      return { label_pt: parts[0], label_en: null, url: parts[1] ?? "" };
    })
    .filter((m) => m.url);
}

function parseQuizBlocks(formData: FormData): Omit<AcademyQuizQuestion, "id" | "course_id" | "lesson_id" | "created_at" | "updated_at">[] {
  const idsRaw = String(formData.get("quiz_block_ids") ?? "").trim();
  if (!idsRaw) return [];
  const ids = idsRaw.split(",").map((s) => s.trim()).filter(Boolean);

  return ids
    .map((id, order) => {
      const suffix = `_${id}`;
      const question_pt = String(formData.get(`quiz_question_pt${suffix}`) ?? "").trim();
      if (!question_pt) return null;

      const options: AcademyQuizOption[] = (["a", "b", "c", "d"] as const)
        .map((letter) => ({
          id: letter,
          text_pt: String(formData.get(`quiz_option_${letter}_pt${suffix}`) ?? "").trim(),
          text_en: String(formData.get(`quiz_option_${letter}_en${suffix}`) ?? "").trim() || null,
        }))
        .filter((o) => o.text_pt);

      return {
        question_pt,
        question_en: String(formData.get(`quiz_question_en${suffix}`) ?? "").trim() || null,
        options,
        correct_option_id: String(formData.get(`quiz_correct${suffix}`) ?? "a"),
        explanation_pt: String(formData.get(`quiz_explanation_pt${suffix}`) ?? "").trim() || null,
        explanation_en: String(formData.get(`quiz_explanation_en${suffix}`) ?? "").trim() || null,
        order,
      };
    })
    .filter((q): q is NonNullable<typeof q> => q !== null && q.options.length >= 2);
}

export async function upsertAcademyLesson(courseId: string, moduleId: string, lessonId: string | null, formData: FormData) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const title_pt = String(formData.get("title_pt") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const durationRaw = String(formData.get("video_duration_seconds") ?? "").trim();

  const payload: Omit<AcademyLesson, "id" | "created_at" | "updated_at"> = {
    module_id: moduleId,
    slug: slugInput || slugify(title_pt, { lower: true, strict: true }),
    title_pt,
    title_en: String(formData.get("title_en") ?? "") || null,
    content_pt: String(formData.get("content_pt") ?? "") || null,
    content_en: String(formData.get("content_en") ?? "") || null,
    video_url: String(formData.get("video_url") ?? "") || null,
    video_poster_url: String(formData.get("video_poster_url") ?? "") || null,
    video_vtt_url: String(formData.get("video_vtt_url") ?? "") || null,
    video_duration_seconds: durationRaw ? Number(durationRaw) : null,
    transcript_pt: String(formData.get("transcript_pt") ?? "") || null,
    transcript_en: String(formData.get("transcript_en") ?? "") || null,
    materials: parseMaterials(String(formData.get("materials") ?? "")),
    production_notes: String(formData.get("production_notes") ?? "") || null,
    status: (String(formData.get("status") ?? "draft")) as AcademyLesson["status"],
    order: Number(formData.get("order") ?? 0),
  };

  const isNew = !lessonId;
  let finalLessonId = lessonId;
  if (lessonId) {
    await client.from("academy_lessons").update(payload).eq("id", lessonId);
  } else {
    const { data: inserted } = await client.from("academy_lessons").insert(payload).select("id").single();
    finalLessonId = inserted?.id ?? null;
  }

  if (finalLessonId) {
    const quizRows = parseQuizBlocks(formData).map((q) => ({ ...q, course_id: courseId, lesson_id: finalLessonId }));
    await client.from("academy_quiz_questions").delete().eq("lesson_id", finalLessonId);
    if (quizRows.length > 0) {
      await client.from("academy_quiz_questions").insert(quizRows);
    }
  }

  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: isNew ? "create" : "update", entityType: "aula da Academy", entityLabel: title_pt });
  }

  revalidatePath(`/admin/academy/cursos/${courseId}/modulos/${moduleId}/aulas`);
  redirect(`/admin/academy/cursos/${courseId}/modulos/${moduleId}/aulas?saved=1`);
}

export async function deleteAcademyLesson(courseId: string, moduleId: string, lessonId: string) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: lesson } = await client.from("academy_lessons").select("title_pt").eq("id", lessonId).single();
  await client.from("academy_lessons").delete().eq("id", lessonId);
  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "aula da Academy", entityLabel: lesson?.title_pt });
  }
  revalidatePath(`/admin/academy/cursos/${courseId}/modulos/${moduleId}/aulas`);
}
