import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { pickLocale } from "@/lib/locale-content";
import { InstitutionalPostView } from "@/components/InstitutionalPostView";
import { institucionalPath } from "@/lib/institucional-url";
import type { Columnist, InstitutionalPost } from "@/types/database.types";

const seoSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br";

export const revalidate = 300;

async function getPost(slug: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;
  const { data } = await client.from("institutional_posts").select("*").eq("slug", slug).eq("status", "published").single();
  if (!data) return null;
  const post = data as InstitutionalPost;
  const { data: authorRows } = await client.from("institutional_post_authors").select("columnist_id").eq("post_id", post.id);
  const authorIds = ((authorRows ?? []) as { columnist_id: string }[]).map((a) => a.columnist_id);
  const columnists =
    authorIds.length > 0 ? (((await client.from("columnists").select("*").in("id", authorIds)).data ?? []) as Columnist[]) : [];
  return { ...post, columnists };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Não encontrado" };
  const ptUrl = `${seoSiteUrl}${institucionalPath(post, "pt")}`;
  const enUrl = `${seoSiteUrl}${institucionalPath(post, "en")}`;
  return {
    title: `${pickLocale(locale, post.title_pt, post.title_en)} | Grupo Festina`,
    description: pickLocale(locale, post.excerpt_pt, post.excerpt_en) ?? undefined,
    alternates: {
      canonical: locale === "en" ? enUrl : ptUrl,
      languages: { pt: ptUrl, en: enUrl, "x-default": ptUrl },
    },
  };
}

export default async function InstitucionalPostPage({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <section className="section-padding" style={{ backgroundColor: "var(--site-bg)", paddingTop: "6rem" }}>
      <div className="container-xl" style={{ maxWidth: "760px" }}>
        <InstitutionalPostView post={post} columnists={post.columnists} locale={locale} />
      </div>
    </section>
  );
}
