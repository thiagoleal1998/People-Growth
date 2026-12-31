import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PromptForm } from "../PromptForm";
import type { AiLabPrompt } from "@/types/database.types";

export default async function EditarAiLabPromptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: item } = await (supabase as any).from("ai_lab_prompts").select("*").eq("id", id).single();

  if (!item) notFound();

  return <PromptForm item={item as AiLabPrompt} />;
}
