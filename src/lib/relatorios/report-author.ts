import type { UserProfile } from "@/types/database.types";
import { createClient } from "@/lib/supabase/server";

const ROLE_FALLBACK_LABELS: Record<string, string> = {
  admin: "Administrador(a)",
  equipe: "Colaborador(a)",
  columnist: "Colunista",
};

/**
 * "Nome — cargo" for the Relatórios Word export header. Mirrors the
 * name+role-label resolution in src/lib/messages-data.ts's resolveProfiles
 * (columnist's own role_pt when linked, a generic role label otherwise),
 * just for a single profile instead of a batch.
 */
export async function resolveReportAuthor(profile: UserProfile): Promise<{ name: string; role: string }> {
  const fallbackRole = ROLE_FALLBACK_LABELS[profile.role] ?? profile.role;
  if (!profile.columnist_id) return { name: profile.email, role: fallbackRole };

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("columnists").select("name, role_pt").eq("id", profile.columnist_id).single();
  return {
    name: data?.name || profile.email,
    role: data?.role_pt?.trim() || fallbackRole,
  };
}
