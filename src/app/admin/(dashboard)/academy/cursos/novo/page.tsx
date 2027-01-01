import { createClient } from "@/lib/supabase/server";
import { CourseForm } from "../CourseForm";

export default async function NovoAcademyCoursePage() {
  const supabase = await createClient();
  const { data: columnists } = await (supabase as any).from("columnists").select("id, name").eq("status", "active").order("name");
  return <CourseForm columnists={columnists ?? []} />;
}
