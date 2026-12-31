"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { uploadPublicImage } from "@/lib/supabase/storage";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logActivity } from "@/lib/activity-log";

export async function updateSiteConfig(formData: FormData) {
  const supabase = await createClient();
  const actor = await getCurrentProfile();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const { url: logoUrl, error: logoError } = await uploadPublicImage(formData.get("logo_file"), "logos");
  if (logoUrl) {
    await client.from("site_config").upsert({ key: "logo_url", value: logoUrl });
  }

  const { url: faviconUrl, error: faviconError } = await uploadPublicImage(formData.get("favicon_file"), "favicons");
  if (faviconUrl) {
    await client.from("site_config").upsert({ key: "favicon_url", value: faviconUrl });
  }

  // Separate from logo_url: that one is a white wordmark, made only for the
  // dark login panel / sidebars — invisible on a white document page (the
  // Word export), hence this colored variant for light backgrounds.
  const { url: logoDocumentUrl, error: logoDocumentError } = await uploadPublicImage(formData.get("logo_document_file"), "logos");
  if (logoDocumentUrl) {
    await client.from("site_config").upsert({ key: "logo_document_url", value: logoDocumentUrl });
  }

  const entries = Array.from(formData.entries()).filter(
    ([key]) =>
      key !== "" &&
      key !== "is_live" &&
      key !== "media_enabled" &&
      key !== "tse_widget_enabled" &&
      key !== "sports_widget_enabled" &&
      key !== "testimonials_enabled" &&
      key !== "portfolio_enabled" &&
      key !== "courses_enabled" &&
      key !== "institucional_enabled" &&
      key !== "festina_tools_enabled" &&
      key !== "ai_lab_enabled" &&
      key !== "academy_enabled" &&
      key !== "logo_file" &&
      key !== "favicon_file" &&
      key !== "logo_document_file"
  );

  await client.from("site_config").upsert({ key: "is_live", value: formData.get("is_live") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "media_enabled", value: formData.get("media_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "tse_widget_enabled", value: formData.get("tse_widget_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "sports_widget_enabled", value: formData.get("sports_widget_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "testimonials_enabled", value: formData.get("testimonials_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "portfolio_enabled", value: formData.get("portfolio_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "courses_enabled", value: formData.get("courses_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "institucional_enabled", value: formData.get("institucional_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "festina_tools_enabled", value: formData.get("festina_tools_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "ai_lab_enabled", value: formData.get("ai_lab_enabled") === "on" ? "true" : "false" });
  await client.from("site_config").upsert({ key: "academy_enabled", value: formData.get("academy_enabled") === "on" ? "true" : "false" });

  for (const [key, value] of entries) {
    await client.from("site_config").upsert({ key, value: String(value) });
  }

  if (actor) {
    await logActivity({ userId: actor.id, userEmail: actor.email, action: "update", entityType: "configurações" });
  }

  revalidatePath("/admin/configuracoes");
  revalidatePath("/[locale]", "layout");
  const errorParams = [
    logoError ? `logoError=${encodeURIComponent(logoError)}` : "",
    faviconError ? `faviconError=${encodeURIComponent(faviconError)}` : "",
    logoDocumentError ? `logoDocumentError=${encodeURIComponent(logoDocumentError)}` : "",
  ].filter(Boolean).join("&");
  redirect(`/admin/configuracoes?saved=1${errorParams ? `&${errorParams}` : ""}`);
}
