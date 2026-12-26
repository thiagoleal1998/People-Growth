import { createClient, createAdminClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { DocumentosTabs } from "./DocumentosTabs";
import type { InternalDocument } from "@/types/database.types";

export default async function DocumentosPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab = tab === "estrategia" ? "estrategia" : "atas";
  const supabase = await createClient();
  const admin = await createAdminClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [{ data }, { data: profiles }] = await Promise.all([
    (supabase as any).from("documents").select("*").order("document_date", { ascending: false, nullsFirst: false }).order("created_at", { ascending: true }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin as any).from("user_profiles").select("id,email,columnist_id").in("role", ["admin", "equipe"]),
  ]);
  const docs = (data ?? []) as InternalDocument[];
  const atas = docs.filter((d) => d.category === "ata");
  const estrategiaDocs = docs.filter((d) => d.category === "estrategia");

  const profileRows = (profiles ?? []) as { id: string; email: string; columnist_id: string | null }[];
  const columnistIds = profileRows.map((p) => p.columnist_id).filter((id): id is string => !!id);
  const columnistMap = new Map<string, string>();
  if (columnistIds.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: columnists } = await (admin as any).from("columnists").select("id,name").in("id", columnistIds);
    for (const c of (columnists ?? []) as { id: string; name: string }[]) columnistMap.set(c.id, c.name);
  }
  const people = profileRows
    .map((p) => ({ id: p.id, name: (p.columnist_id && columnistMap.get(p.columnist_id)) || p.email }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return (
    <div>
      <PageHeader title="Documentos" subtitle="Atas de reunião e documentos institucionais/estratégicos, visíveis só para C-level (fundadores)." />
      <DocumentosTabs atas={atas} estrategiaDocs={estrategiaDocs} people={people} initialTab={initialTab} />
    </div>
  );
}
