"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { uploadPublicImage, uploadPublicImageFromUrl } from "@/lib/supabase/storage";
import { driveThumbnailUrl } from "@/lib/google-drive";
import { logActivity } from "@/lib/activity-log";
import { parseInstagramPostUrls } from "@/lib/instagram-posts";
import type { Columnist, ColumnistProject } from "@/types/database.types";

export async function upsertColumnist(id: string | null, formData: FormData) {
  // Admin-only write path — uses the service-role client (not createClient())
  // because this payload sets is_founder/status, which the "authenticated"
  // Postgres role has no column privilege for (112_columnists_column_grants.sql)
  // precisely so a columnist's own session can never set those fields directly.
  const supabase = await createAdminClient();
  const actor = await getCurrentProfile();

  const { url: uploadedPhotoUrl, error: photoError } = await uploadPublicImage(formData.get("photo_file"), "columnists");
  const name = String(formData.get("name") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();

  // terms_accepted_at/terms_declined_at are deliberately excluded — the
  // columnist answers that themselves from their own panel (TermsGate), this
  // form only ever shows it read-only (see TermsAcceptanceStatus below).
  const payload: Omit<Columnist, "id" | "created_at" | "updated_at" | "terms_accepted_at" | "terms_declined_at"> = {
    name,
    slug: slugInput || slugify(name, { lower: true, strict: true }),
    gender: (String(formData.get("gender") ?? "masculino")) as Columnist["gender"],
    role_pt: String(formData.get("role_pt") ?? "") || null,
    role_en: String(formData.get("role_en") ?? "") || null,
    tagline_pt: String(formData.get("tagline_pt") ?? "").slice(0, 80) || null,
    tagline_en: String(formData.get("tagline_en") ?? "").slice(0, 80) || null,
    bio_pt: String(formData.get("bio_pt") ?? "") || null,
    bio_en: String(formData.get("bio_en") ?? "") || null,
    milestones_pt: String(formData.get("milestones_pt") ?? "") || null,
    milestones_en: String(formData.get("milestones_en") ?? "") || null,
    photo_url: uploadedPhotoUrl || String(formData.get("photo_url") ?? "").trim() || String(formData.get("current_photo_url") ?? "") || null,
    email: String(formData.get("email") ?? "") || null,
    linkedin_url: String(formData.get("linkedin_url") ?? "") || null,
    instagram_url: String(formData.get("instagram_url") ?? "") || null,
    whatsapp_url: String(formData.get("whatsapp_url") ?? "") || null,
    website_url: String(formData.get("website_url") ?? "") || null,
    video_url: String(formData.get("video_url") ?? "").trim() || null,
    whatsapp_share_message_pt: String(formData.get("whatsapp_share_message_pt") ?? "").trim() || null,
    whatsapp_share_message_en: String(formData.get("whatsapp_share_message_en") ?? "").trim() || null,
    status: (String(formData.get("status") ?? "active")) as Columnist["status"],
    order: Number(formData.get("order") ?? 0),
    is_founder: formData.get("is_founder") === "on",
    org_chart_role: String(formData.get("org_chart_role") ?? "").trim() || null,
    org_chart_manager_id: String(formData.get("org_chart_manager_id") ?? "").trim() || null,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const isNew = !id;
  let articleId = id;
  if (id) {
    await client.from("columnists").update(payload).eq("id", id);
  } else {
    const { data } = await client.from("columnists").insert(payload).select("id").single();
    articleId = data?.id ?? null;
  }

  if (articleId) {
    const urls = parseInstagramPostUrls(String(formData.get("instagram_posts") ?? ""));
    await client.from("columnist_instagram_posts").delete().eq("columnist_id", articleId);
    if (urls.length > 0) {
      await client.from("columnist_instagram_posts").insert(urls.map((post_url, order) => ({ columnist_id: articleId, post_url, order })));
    }
  }

  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: isNew ? "create" : "update", entityType: "colunista", entityLabel: name });
  }

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin/empresa");
  revalidatePath("/colunista/empresa");
  revalidatePath("/[locale]/conteudo", "page");
  revalidatePath("/[locale]/sobre", "page");
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]", "page");

  if (photoError && articleId) {
    redirect(`/admin/colunistas/${articleId}?imageError=${encodeURIComponent(photoError)}`);
  }
  redirect("/admin/usuarios?tab=colunistas&saved=1");
}

export async function deleteColumnist(id: string) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: columnist } = await client.from("columnists").select("name").eq("id", id).single();
  await client.from("columnists").delete().eq("id", id);
  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: "delete", entityType: "colunista", entityLabel: columnist?.name });
  }
  revalidatePath("/admin/usuarios");
  revalidatePath("/admin/empresa");
  revalidatePath("/colunista/empresa");
}

export async function upsertColumnistProject(id: string | null, columnistId: string, formData: FormData): Promise<ColumnistProject> {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Preencha o título do projeto.");

  let coverImage = String(formData.get("cover_image") ?? "").trim() || null;
  const driveThumb = coverImage ? driveThumbnailUrl(coverImage) : null;
  if (driveThumb) {
    const { url: hostedUrl } = await uploadPublicImageFromUrl(driveThumb, "columnist-projects");
    if (!hostedUrl) throw new Error("Não consegui buscar a prévia desse arquivo do Google Drive. Confirme que o compartilhamento está como \"Qualquer pessoa com o link\" (não restrito) e tente de novo.");
    coverImage = hostedUrl;
  }
  const { url: uploadedCoverUrl, error: coverError } = await uploadPublicImage(formData.get("cover_image_file"), "columnist-projects");
  if (coverError) throw new Error(coverError);
  if (uploadedCoverUrl) coverImage = uploadedCoverUrl;

  const isFeatured = formData.get("is_featured") === "true";
  const payload = {
    columnist_id: columnistId,
    title,
    description: String(formData.get("description") ?? "").trim() || null,
    link_url: String(formData.get("link_url") ?? "").trim() || null,
    site_url: String(formData.get("site_url") ?? "").trim() || null,
    cover_image: coverImage,
    is_public: formData.get("is_public") !== "false",
    is_featured: isFeatured,
  };

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  // Only one project can be featured per columnist — unset any other one
  // first so checking this box always "moves" the featured slot instead of
  // needing the UI to juggle unchecking the previous holder itself.
  if (isFeatured) {
    await client.from("columnist_projects").update({ is_featured: false }).eq("columnist_id", columnistId).neq("id", id ?? "");
  }
  const { data, error } = id
    ? await client.from("columnist_projects").update(payload).eq("id", id).select("*").single()
    : await client.from("columnist_projects").insert(payload).select("*").single();
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/colunistas/${columnistId}`);
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]/conteudo/colunista/[slug]", "page");
  return data as ColumnistProject;
}

export async function deleteColumnistProject(id: string): Promise<void> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("columnist_projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]/conteudo/colunista/[slug]", "page");
}

export async function reorderColumnistProjects(columnistId: string, orderedIds: string[]): Promise<void> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  await Promise.all(orderedIds.map((id, index) => client.from("columnist_projects").update({ order: index }).eq("id", id)));
  revalidatePath(`/admin/colunistas/${columnistId}`);
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]/conteudo/colunista/[slug]", "page");
}
