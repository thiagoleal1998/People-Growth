"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { uploadPublicImage, uploadPublicImageFromUrl } from "@/lib/supabase/storage";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logActivity, diffFields, ARTICLE_TRACKED_FIELDS } from "@/lib/activity-log";
import { calculateReadTime } from "@/lib/markdown-lite";
import { insertNotification, type NotificationTemplateKey } from "@/lib/notify";
import type { Article, ArticleSource } from "@/types/database.types";

// Mirrors the `tabs` array in ArticleForm.tsx (kept as a separate literal
// here rather than importing it — that file is a "use client" component,
// not something a server action module should pull in). Every redirect
// below echoes this back in the URL so the form reopens on whichever tab
// was active when "Salvar" was clicked, instead of always bouncing to
// "Conteúdo" — a plain `redirect()` is a real navigation that remounts the
// form and resets any plain useState, regardless of where it points.
const ARTICLE_FORM_TABS = ["conteudo", "fontes", "detalhes", "seo"];
function tabQueryParam(formData: FormData): string {
  const tab = String(formData.get("active_tab") ?? "");
  return ARTICLE_FORM_TABS.includes(tab) ? `&tab=${tab}` : "";
}

// Shared by publishArticle/approveAndSchedule/requestChanges — resolves
// which login is linked to a columnist (user_profiles' own RLS only allows
// reading your own row, hence the admin client) and drops a notification
// in their bell (text comes from notification_templates, see src/lib/notify.ts).
async function notifyColumnist(columnistId: string | null, key: NotificationTemplateKey, vars: Record<string, string>, link: string) {
  if (!columnistId) return;
  const admin = await createAdminClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: columnistProfile } = await (admin as any).from("user_profiles").select("id").eq("columnist_id", columnistId).single();
  if (!columnistProfile) return;
  const supabase = await createClient();
  await insertNotification(supabase, columnistProfile.id, key, vars, link);
}

// Rows come in as parallel source_label / source_url fields; rows without a label are dropped.
function parseHomeSlot(formData: FormData): "principal" | "secundario_1" | "secundario_2" | "secundario_3" | null {
  const value = String(formData.get("home_slot") ?? "");
  return value === "principal" || value === "secundario_1" || value === "secundario_2" || value === "secundario_3" ? value : null;
}

function parseSources(formData: FormData): ArticleSource[] {
  const labels = formData.getAll("source_label").map((value) => String(value).trim());
  const urls = formData.getAll("source_url").map((value) => String(value).trim());
  return labels.map((label, i) => ({ label, url: urls[i] || null })).filter((source) => source.label !== "");
}

export async function upsertArticle(id: string | null, formData: FormData) {
  let articleIdForErrorRedirect = id;
  try {
    await upsertArticleInner(id, formData);
  } catch (err) {
    // Anything unexpected (a thrown exception, not just a Supabase {error})
    // used to bubble up as Next's generic "server error" page with no way
    // to tell what actually happened — surface it on the form instead.
    if (isRedirectError(err)) throw err; // redirect() itself throws — let it through
    const message = err instanceof Error ? err.message : String(err);
    console.error("upsertArticle failed:", err);
    redirect(`/admin/artigos/${articleIdForErrorRedirect ?? "novo"}?saveError=${encodeURIComponent(message)}${tabQueryParam(formData)}`);
  }
}

function isRedirectError(err: unknown): boolean {
  return typeof err === "object" && err !== null && "digest" in err && typeof (err as { digest?: unknown }).digest === "string" && (err as { digest: string }).digest.startsWith("NEXT_REDIRECT");
}

async function upsertArticleInner(id: string | null, formData: FormData) {
  const supabase = await createClient();
  const profile = await getCurrentProfile();

  const { url: coverImageUrl, error: imageError } = await uploadPublicImage(formData.get("cover_image_file"), "articles");

  // A pasted "...ou URL da imagem" link stays pointed at its original host
  // otherwise — fragile (the host can go down, hotlink-block, or in the
  // AI-image case above, expire within the hour) and, worse, it skips
  // /api/og-image's resize entirely, so openGraph.images keeps *claiming*
  // 1200x630 for whatever aspect ratio the real file actually is. WhatsApp
  // in particular is known to silently drop the preview image once the
  // declared size doesn't match — exactly what happened to a real published
  // article. Mirroring it into our own Storage here means every article's
  // cover goes through the same resize pipeline, file upload or pasted URL
  // alike. Best-effort: on any failure (dead link, blocked, not an image)
  // this just falls through to the raw URL as before, same as today.
  let mirroredCoverUrl: string | null = null;
  const pastedCoverUrl = String(formData.get("cover_image_url") ?? "").trim();
  const ownStoragePrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;
  if (!coverImageUrl && pastedCoverUrl && !pastedCoverUrl.startsWith(ownStoragePrefix)) {
    const mirrored = await uploadPublicImageFromUrl(pastedCoverUrl, "articles");
    mirroredCoverUrl = mirrored.url;
  }

  const title_pt = String(formData.get("title_pt") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const intent = String(formData.get("intent") ?? "");
  // "Salvar rascunho" always forces draft, ignoring whatever the Status
  // dropdown is set to — a quick way to stash work without touching status.
  const status = (intent === "draft" ? "draft" : String(formData.get("status") ?? "draft")) as Article["status"];
  const categoryId = String(formData.get("category_id") ?? "");
  const columnistId = String(formData.get("columnist_id") ?? "");
  const format = (String(formData.get("format") ?? "noticia")) as Article["format"];
  const scheduledFor = String(formData.get("scheduled_for") ?? "").trim() || null;

  if (status === "scheduled" && !scheduledFor) {
    throw new Error("Defina a data e hora de publicação para agendar o artigo.");
  }

  // Normalize any "\r\n" that might still slip through — the markdown-lite
  // renderer's paragraph/list/quote splitting only recognizes plain "\n\n".
  const contentPt = String(formData.get("content_pt") ?? "").replace(/\r\n?/g, "\n");

  const payload: Omit<Article, "id" | "created_at" | "updated_at" | "views"> = {
    title_pt,
    title_en: String(formData.get("title_en") ?? "") || null,
    slug: slugInput || slugify(title_pt, { lower: true, strict: true }),
    content_pt: contentPt,
    content_en: String(formData.get("content_en") ?? "").replace(/\r\n?/g, "\n") || null,
    excerpt_pt: String(formData.get("excerpt_pt") ?? "") || null,
    excerpt_en: String(formData.get("excerpt_en") ?? "") || null,
    summary_pt: String(formData.get("summary_pt") ?? "") || null,
    summary_en: String(formData.get("summary_en") ?? "") || null,
    cover_image: coverImageUrl || mirroredCoverUrl || pastedCoverUrl || String(formData.get("current_cover_image") ?? "") || null,
    cover_image_caption: String(formData.get("cover_image_caption") ?? "") || null,
    cover_image_credit: String(formData.get("cover_image_credit") ?? "") || null,
    video_url: String(formData.get("video_url") ?? "").trim() || null,
    sources: parseSources(formData),
    home_slot: parseHomeSlot(formData),
    is_special_feature: formData.get("is_special_feature") === "on",
    is_updating: formData.get("is_updating") === "on",
    ai_usage: formData.get("ai_used") === "yes" ? formData.getAll("ai_usage").map((value) => String(value)) : [],
    category_id: categoryId || null,
    format,
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
    scheduled_for: scheduledFor,
    columnist_id: columnistId || null,
    read_time: calculateReadTime(contentPt),
    seo_title_pt: String(formData.get("seo_title_pt") ?? "") || null,
    seo_title_en: String(formData.get("seo_title_en") ?? "") || null,
    seo_desc_pt: String(formData.get("seo_desc_pt") ?? "") || null,
    seo_desc_en: String(formData.get("seo_desc_en") ?? "") || null,
    // Saving through the main editor supersedes any standing "alterações
    // solicitadas" note (see requestChanges) — it's been acted on.
    review_feedback: null,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  let articleId = id;
  const isNew = !articleId;
  let oldArticle: Article | null = null;
  let saveError: string | null = null;
  if (articleId) {
    const { data } = await client.from("articles").select("*").eq("id", articleId).single();
    oldArticle = data as Article | null;
    // Only overwrite published_at when transitioning into "published"; keep existing otherwise.
    const { published_at: _publishedAt, ...updatePayload } = payload;
    // Going live for the first time takes today's date; an article that was already published
    // before (sent back for approval after an edit) keeps the date it had.
    const finalPayload =
      status === "published" && oldArticle?.status !== "published"
        ? { ...payload, published_at: oldArticle?.published_at ?? payload.published_at }
        : updatePayload;
    // .select() after update is required to actually prove a row was
    // written — RLS silently returns success with zero rows (no error at
    // all) when the policy blocks the write, which looks identical to a
    // real save unless you check that a row actually came back.
    const { data: updated, error } = await client.from("articles").update(finalPayload).eq("id", articleId).select("id");
    if (error) saveError = error.message;
    else if (!updated || updated.length === 0) saveError = "A alteração não foi salva — sem permissão para editar este artigo.";
  } else {
    const { data, error } = await client.from("articles").insert(payload).select("id").single();
    if (error) saveError = error.message;
    articleId = data?.id ?? null;
  }

  // A home slot holds one article at a time: taking it moves it off whichever
  // article held it before.
  if (!saveError && payload.home_slot && articleId) {
    await client.from("articles").update({ home_slot: null }).eq("home_slot", payload.home_slot).neq("id", articleId);
  }

  // Additional categories (beyond the primary category_id above): replace the
  // whole set on every save, same approach as the home slot. The primary
  // category is excluded even if it was somehow submitted as an extra one too.
  if (!saveError && articleId) {
    const extraCategoryIds = [...new Set(formData.getAll("extra_category_ids").map((value) => String(value)).filter((cid) => cid && cid !== categoryId))];
    await client.from("article_categories").delete().eq("article_id", articleId);
    if (extraCategoryIds.length > 0) {
      await client.from("article_categories").insert(extraCategoryIds.map((category_id) => ({ article_id: articleId, category_id })));
    }
  }

  // Co-columnists (collaborative pieces): same replace-the-whole-set approach,
  // excluding the primary columnist even if somehow submitted as a co-columnist too.
  if (!saveError && articleId) {
    const coauthorIds = [...new Set(formData.getAll("coauthor_ids").map((value) => String(value)).filter((aid) => aid && aid !== columnistId))];
    await client.from("article_coauthors").delete().eq("article_id", articleId);
    if (coauthorIds.length > 0) {
      await client.from("article_coauthors").insert(coauthorIds.map((columnist_id) => ({ article_id: articleId, columnist_id })));
    }
  }

  // A failed write (e.g. a duplicate slug) must never look like a success —
  // this used to redirect to ?saved=1 unconditionally regardless of error.
  if (saveError) {
    redirect(`/admin/artigos/${articleId ?? "novo"}?saveError=${encodeURIComponent(saveError)}${tabQueryParam(formData)}`);
  }

  if (profile) {
    const changes = diffFields(oldArticle, payload, ARTICLE_TRACKED_FIELDS);
    await logActivity({
      userId: profile.id,
      userEmail: profile.email,
      action: isNew ? "create" : "update",
      entityType: "artigo",
      entityLabel: title_pt,
      details: changes,
    });
  }

  revalidatePath("/admin/artigos");
  revalidatePath("/[locale]", "page");

  if (imageError && articleId) {
    redirect(`/admin/artigos/${articleId}?imageError=${encodeURIComponent(imageError)}${tabQueryParam(formData)}`);
  }
  // Stay on the article being edited instead of bouncing back to the list —
  // the person decides when they're done, not the save action.
  redirect(`/admin/artigos/${articleId}?saved=1${tabQueryParam(formData)}`);
}

// Sets an article's place on the home straight from the list, without opening the editor.
// The slot is exclusive: whichever article held it before loses it.
export async function setHomeSlot(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const slot = parseHomeSlot(formData);
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: article } = await client.from("articles").select("title_pt").eq("id", id).single();
  if (slot) await client.from("articles").update({ home_slot: null }).eq("home_slot", slot).neq("id", id);
  await client.from("articles").update({ home_slot: slot }).eq("id", id);
  if (profile) {
    await logActivity({ userId: profile.id, userEmail: profile.email, action: "update", entityType: "artigo", entityLabel: `${article?.title_pt ?? ""} (posição na home)` });
  }
  revalidatePath("/admin/artigos");
  revalidatePath("/[locale]", "page");
}

export async function publishArticle(id: string) {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: article } = await client.from("articles").select("title_pt, columnist_id, published_at").eq("id", id).single();
  // The publish date is set once, on the first publication. An article sent back
  // for approval after an edit keeps its original date, so it does not jump to the top.
  await client.from("articles").update({ status: "published", published_at: article?.published_at ?? new Date().toISOString() }).eq("id", id);
  if (profile) {
    await logActivity({ userId: profile.id, userEmail: profile.email, action: "publish", entityType: "artigo", entityLabel: article?.title_pt });
  }
  await notifyColumnist(article?.columnist_id ?? null, "article_published", { title: article?.title_pt ?? "" }, `/colunista/artigos/${id}`);
  revalidatePath("/admin/artigos");
  revalidatePath("/[locale]", "page");
}

export async function approveAndSchedule(id: string) {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: article } = await client.from("articles").select("title_pt, columnist_id, scheduled_for").eq("id", id).single();
  if (!article?.scheduled_for) return;
  await client.from("articles").update({ status: "scheduled" }).eq("id", id);
  if (profile) {
    await logActivity({ userId: profile.id, userEmail: profile.email, action: "publish", entityType: "artigo", entityLabel: `${article.title_pt} (agendado)` });
  }
  await notifyColumnist(
    article.columnist_id,
    "article_approved_scheduled",
    {
      title: article.title_pt,
      scheduled_for: new Date(article.scheduled_for).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }),
    },
    `/colunista/artigos/${id}`
  );
  revalidatePath("/admin/artigos");
  revalidatePath(`/admin/artigos/${id}`);
}

// Sends a pending article back to draft with written feedback instead of
// approving it outright — the columnist sees the note on their edit form and
// gets a notification (reusing the same bell used by the ticket system).
export async function requestChanges(id: string, feedback: string) {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Não autenticado.");
  if (!feedback.trim()) throw new Error("Escreva o que precisa mudar antes de enviar.");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const { data: article } = await client.from("articles").select("title_pt, columnist_id").eq("id", id).single();
  if (!article) return;

  await client.from("articles").update({ status: "draft", review_feedback: feedback }).eq("id", id);

  await notifyColumnist(article.columnist_id, "article_changes_requested", { title: article.title_pt, feedback }, `/colunista/artigos/${id}`);

  // The article's own review_feedback column only ever holds the CURRENT
  // note — it's nulled out once the columnist acts on it (see upsertOwnArticle
  // /upsertArticle). Passing it as a field change here is what actually
  // preserves the full text in "Relatório de atividade" once that happens.
  await logActivity({
    userId: profile.id,
    userEmail: profile.email,
    action: "update",
    entityType: "artigo",
    entityLabel: `${article.title_pt} (alterações solicitadas)`,
    details: [{ field: "Alterações solicitadas", before: "", after: feedback }],
  });

  revalidatePath("/admin/artigos");
  revalidatePath(`/admin/artigos/${id}`);
}

export async function deleteArticle(id: string) {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data: article } = await client.from("articles").select("title_pt").eq("id", id).single();
  await client.from("articles").delete().eq("id", id);
  if (profile) {
    await logActivity({ userId: profile.id, userEmail: profile.email, action: "delete", entityType: "artigo", entityLabel: article?.title_pt });
  }
  revalidatePath("/admin/artigos");
  revalidatePath("/[locale]", "page");
}
