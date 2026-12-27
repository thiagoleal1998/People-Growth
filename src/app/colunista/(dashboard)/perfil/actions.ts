"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, panelBasePath } from "@/lib/auth/profile";
import { uploadPublicImage, uploadPublicImageFromUrl } from "@/lib/supabase/storage";
import { driveThumbnailUrl } from "@/lib/google-drive";
import { logActivity } from "@/lib/activity-log";
import { parseInstagramPostUrls } from "@/lib/instagram-posts";
import type { ColumnistProject } from "@/types/database.types";

// Thrown rather than redirected — called directly from a small standalone form
// (ChangePasswordCard), not the big profile form, so a mistake here never
// discards whatever is mid-typed in the rest of the profile page.
export async function changeOwnPassword(newPassword: string) {
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Sessão expirada. Atualize a página e entre novamente.");
  if (newPassword.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

export async function updateOwnColumnistProfile(formData: FormData) {
  const profile = await getCurrentProfile();
  const basePath = panelBasePath(profile?.role ?? "columnist");
  // Keeps the user on whichever tab they were editing instead of bouncing
  // back to the first one after every save.
  const activeTab = String(formData.get("active_tab") ?? "foto");
  if (!profile?.columnist_id) {
    redirect(`${basePath}/perfil?tab=${activeTab}&error=` + encodeURIComponent("Seu login ainda não está vinculado a um perfil de colunista."));
  }

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const { url: photoUrl, error: photoError } = await uploadPublicImage(formData.get("photo_file"), "columnists");
  if (photoUrl) {
    await client.from("columnists").update({ photo_url: photoUrl }).eq("id", profile.columnist_id!);
  }

  const payload = {
    gender: (String(formData.get("gender") ?? "masculino")) as "masculino" | "feminino",
    role_pt: String(formData.get("role_pt") ?? "") || null,
    role_en: String(formData.get("role_en") ?? "") || null,
    tagline_pt: String(formData.get("tagline_pt") ?? "").slice(0, 80) || null,
    tagline_en: String(formData.get("tagline_en") ?? "").slice(0, 80) || null,
    bio_pt: String(formData.get("bio_pt") ?? "") || null,
    bio_en: String(formData.get("bio_en") ?? "") || null,
    milestones_pt: String(formData.get("milestones_pt") ?? "") || null,
    milestones_en: String(formData.get("milestones_en") ?? "") || null,
    linkedin_url: String(formData.get("linkedin_url") ?? "") || null,
    instagram_url: String(formData.get("instagram_url") ?? "") || null,
    whatsapp_url: String(formData.get("whatsapp_url") ?? "") || null,
    website_url: String(formData.get("website_url") ?? "") || null,
    video_url: String(formData.get("video_url") ?? "").trim() || null,
    whatsapp_share_message_pt: String(formData.get("whatsapp_share_message_pt") ?? "").trim() || null,
    whatsapp_share_message_en: String(formData.get("whatsapp_share_message_en") ?? "").trim() || null,
  };

  await client.from("columnists").update(payload).eq("id", profile.columnist_id);

  const instagramUrls = parseInstagramPostUrls(String(formData.get("instagram_posts") ?? ""));
  await client.from("columnist_instagram_posts").delete().eq("columnist_id", profile.columnist_id);
  if (instagramUrls.length > 0) {
    await client.from("columnist_instagram_posts").insert(instagramUrls.map((post_url, order) => ({ columnist_id: profile.columnist_id, post_url, order })));
  }

  revalidatePath("/colunista/perfil");
  revalidatePath("/equipe/perfil");
  revalidatePath("/[locale]/conteudo", "page");
  revalidatePath("/[locale]/sobre", "page");
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]", "page");
  redirect(`${basePath}/perfil?saved=1&tab=${activeTab}${photoError ? `&photoError=${encodeURIComponent(photoError)}` : ""}`);
}

export async function upsertOwnColumnistProject(id: string | null, columnistId: string, formData: FormData): Promise<ColumnistProject> {
  const profile = await getCurrentProfile();
  // columnistId comes from the client, but RLS ("Columnist manages own
  // projects" in migration 107) would reject a mismatched id anyway — this
  // check just turns that into a clear error instead of a silent no-op.
  if (!profile?.columnist_id || profile.columnist_id !== columnistId) {
    throw new Error("Seu login não está vinculado a este perfil de colunista.");
  }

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
  if (isFeatured) {
    await client.from("columnist_projects").update({ is_featured: false }).eq("columnist_id", columnistId).neq("id", id ?? "");
  }
  const { data, error } = id
    ? await client.from("columnist_projects").update(payload).eq("id", id).select("*").single()
    : await client.from("columnist_projects").insert(payload).select("*").single();
  if (error) throw new Error(error.message);

  revalidatePath("/colunista/perfil");
  revalidatePath("/equipe/perfil");
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]/conteudo/colunista/[slug]", "page");
  return data as ColumnistProject;
}

export async function deleteOwnColumnistProject(id: string): Promise<void> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("columnist_projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]/conteudo/colunista/[slug]", "page");
}

export async function reorderOwnColumnistProjects(columnistId: string, orderedIds: string[]): Promise<void> {
  const profile = await getCurrentProfile();
  if (!profile?.columnist_id || profile.columnist_id !== columnistId) {
    throw new Error("Seu login não está vinculado a este perfil de colunista.");
  }
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  await Promise.all(orderedIds.map((id, index) => client.from("columnist_projects").update({ order: index }).eq("id", id)));
  revalidatePath("/colunista/perfil");
  revalidatePath("/equipe/perfil");
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]/conteudo/colunista/[slug]", "page");
}

// Common revalidation after terms_accepted_at/terms_declined_at changes: the
// columnist panel itself (the blocking modal reads this on every layout render)
// plus every public page that can link to or list this columnist's profile,
// since accepting/declining must take effect immediately, not after the
// public pages' own ISR window expires.
function revalidateAfterTermsChange() {
  revalidatePath("/colunista", "layout");
  revalidatePath("/equipe", "layout");
  revalidatePath("/[locale]/conteudo", "page");
  revalidatePath("/[locale]/conteudo/colunistas", "page");
  revalidatePath("/[locale]/conteudo/colunista/[slug]", "page");
  revalidatePath("/[locale]/sobre", "page");
  revalidatePath("/[locale]/sobre/[slug]", "page");
  revalidatePath("/[locale]", "page");
}

export async function acceptTerms() {
  const profile = await getCurrentProfile();
  if (!profile?.columnist_id) return;

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  await client.from("columnists").update({ terms_accepted_at: new Date().toISOString(), terms_declined_at: null }).eq("id", profile.columnist_id);

  await logActivity({ userId: profile.id, userEmail: profile.email, action: "accept", entityType: "termo_aceite", entityLabel: "Termo de Aceite — Colunistas" });
  revalidateAfterTermsChange();
}

export async function declineTerms() {
  const profile = await getCurrentProfile();
  if (!profile?.columnist_id) return;

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  await client.from("columnists").update({ terms_declined_at: new Date().toISOString(), terms_accepted_at: null }).eq("id", profile.columnist_id);

  await logActivity({ userId: profile.id, userEmail: profile.email, action: "decline", entityType: "termo_aceite", entityLabel: "Termo de Aceite — Colunistas" });
  revalidateAfterTermsChange();
}
