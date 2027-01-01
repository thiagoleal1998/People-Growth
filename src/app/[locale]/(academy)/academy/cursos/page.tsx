import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { hreflangAlternates } from "@/lib/seo-url";
import { isAcademyEnabled } from "@/lib/academy/config";
import { CatalogClient } from "./CatalogClient";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "academy" });
  return { title: t("catalog.title"), description: t("catalog.subtitle"), alternates: hreflangAlternates("/academy/cursos", locale === "en" ? "en" : "pt") };
}

export default async function AcademyCatalogPage() {
  if (!(await isAcademyEnabled())) notFound();
  return <CatalogClient />;
}
