import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { hreflangAlternates } from "@/lib/seo-url";
import { isAcademyEnabled } from "@/lib/academy/config";
import { MeusCursosClient } from "./MeusCursosClient";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "academy" });
  return { title: t("myCourses.title"), description: t("myCourses.subtitle"), alternates: hreflangAlternates("/academy/meus-cursos", locale === "en" ? "en" : "pt"), robots: { index: false, follow: true } };
}

export default async function AcademyMeusCursosPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!(await isAcademyEnabled())) notFound();
  const { locale } = await params;
  return <MeusCursosClient locale={locale === "en" ? "en" : "pt"} />;
}
