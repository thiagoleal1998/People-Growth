import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { DocumentosTabs } from "./DocumentosTabs";
import type { InternalDocument } from "@/types/database.types";

export default async function DocumentosPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("documents").select("*").order("document_date", { ascending: false, nullsFirst: false }).order("created_at", { ascending: true });
  const docs = (data ?? []) as InternalDocument[];
  const atas = docs.filter((d) => d.category === "ata");
  const estrategiaDocs = docs.filter((d) => d.category === "estrategia");

  return (
    <div>
      <PageHeader title="Documentos" subtitle="Atas de reunião e documentos institucionais/estratégicos, visíveis só para C-level (fundadores)." />
      <DocumentosTabs atas={atas} estrategiaDocs={estrategiaDocs} />
    </div>
  );
}
