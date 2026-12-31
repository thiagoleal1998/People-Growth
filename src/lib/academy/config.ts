import { createClient } from "@/lib/supabase/server";

export async function isAcademyEnabled(): Promise<boolean> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("site_config").select("value").eq("key", "academy_enabled").maybeSingle();
  return data?.value !== "false";
}
