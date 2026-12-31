import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { AiLabPrompt } from "@/types/database.types";

// Só os prompts publicados (RLS já restringe a "status = active" para
// quem não é admin, então createClient() — não createAdminClient() — é o
// certo aqui: ver CLAUDE.md sobre qual cliente usar). Consumido
// client-side pela Biblioteca de Prompts (src/lib/ai-lab/biblioteca-
// prompts/BibliotecaPromptsTool.tsx) — sem dado pessoal nem de visitante
// envolvido, só leitura de conteúdo editorial.
export const revalidate = 300;

export async function GET() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data } = await client.from("ai_lab_prompts").select("*").eq("status", "active").order("order");
  return NextResponse.json({ prompts: (data ?? []) as AiLabPrompt[] });
}
