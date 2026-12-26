import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { EstrategiaClient } from "./EstrategiaClient";
import type { InternalDocument } from "@/types/database.types";

export default async function EstrategiaPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from("documents")
    .select("*")
    .eq("category", "estrategia")
    .order("created_at", { ascending: true });
  const docs = (data ?? []) as InternalDocument[];

  return (
    <div>
      <PageHeader title="Estratégia" subtitle="Documentos institucionais e de estratégia, visíveis só para C-level (fundadores)." />
      <EstrategiaClient docs={docs} />
    </div>
  );
}
