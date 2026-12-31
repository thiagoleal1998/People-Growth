import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ModuleForm } from "../ModuleForm";
import type { AcademyModule } from "@/types/database.types";

export default async function EditAcademyModulePage({ params }: { params: Promise<{ id: string; moduleId: string }> }) {
  const { id, moduleId } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("academy_modules").select("*").eq("id", moduleId).maybeSingle();
  if (!data) notFound();
  return <ModuleForm courseId={id} item={data as AcademyModule} />;
}
