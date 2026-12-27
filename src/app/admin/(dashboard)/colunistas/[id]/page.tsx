import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ColumnistForm } from "../ColumnistForm";
import type { Columnist, ColumnistProject } from "@/types/database.types";

export default async function EditarColunistaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ imageError?: string; tab?: string }>;
}) {
  const { id } = await params;
  const { imageError, tab } = await searchParams;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const [{ data: item }, { data: allColumnists }, { data: projects }, { data: instagramPosts }] = await Promise.all([
    client.from("columnists").select("*").eq("id", id).single(),
    client.from("columnists").select("*").order("name"),
    client.from("columnist_projects").select("*").eq("columnist_id", id).order("order"),
    client.from("columnist_instagram_posts").select("post_url").eq("columnist_id", id).order("order"),
  ]);

  if (!item) notFound();

  return (
    <ColumnistForm
      item={item as Columnist}
      allColumnists={(allColumnists ?? []) as Columnist[]}
      projects={(projects ?? []) as ColumnistProject[]}
      instagramPostsText={((instagramPosts ?? []) as { post_url: string }[]).map((p) => p.post_url).join("\n")}
      imageError={imageError}
      initialTab={tab}
    />
  );
}
