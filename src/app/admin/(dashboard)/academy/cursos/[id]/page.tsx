import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CourseForm } from "../CourseForm";
import type { AcademyCourse } from "@/types/database.types";

export default async function EditAcademyCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("academy_courses").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return <CourseForm item={data as AcademyCourse} />;
}
