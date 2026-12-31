import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LessonForm } from "../LessonForm";
import type { AcademyLesson, AcademyQuizQuestion } from "@/types/database.types";

export default async function EditAcademyLessonPage({ params }: { params: Promise<{ id: string; moduleId: string; lessonId: string }> }) {
  const { id, moduleId, lessonId } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const { data: lesson } = await client.from("academy_lessons").select("*").eq("id", lessonId).maybeSingle();
  if (!lesson) notFound();
  const { data: quizData } = await client.from("academy_quiz_questions").select("*").eq("lesson_id", lessonId).order("order");

  return <LessonForm courseId={id} moduleId={moduleId} item={lesson as AcademyLesson} quizQuestions={(quizData ?? []) as AcademyQuizQuestion[]} />;
}
