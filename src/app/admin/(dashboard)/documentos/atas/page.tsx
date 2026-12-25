import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { AtasClient } from "./AtasClient";
import type { InternalDocument } from "@/types/database.types";

export default async function AtasPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from("documents")
    .select("*")
    .eq("category", "ata")
    .order("document_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  const atas = (data ?? []) as InternalDocument[];

  return (
    <div>
      <PageHeader title="Atas" subtitle="Atas de reunião, visíveis só para C-level (fundadores)." />
      <AtasClient atas={atas} />
    </div>
  );
}
