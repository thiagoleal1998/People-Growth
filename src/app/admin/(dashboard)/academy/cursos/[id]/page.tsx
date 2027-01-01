import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CourseForm } from "../CourseForm";
import type { AcademyCourse } from "@/types/database.types";

export default async function EditAcademyCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const client = supabase as any;
  const { data } = await client.from("academy_courses").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const { data: columnists } = await client.from("columnists").select("id, name").eq("status", "active").order("name");
  return <CourseForm item={data as AcademyCourse} columnists={columnists ?? []} />;
}
