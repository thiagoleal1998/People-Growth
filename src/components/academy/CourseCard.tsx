// "use client" porque usa useTranslations (hook) — mas uma Server
// Component ainda pode renderizá-lo normalmente (composição padrão do
// App Router), então serve tanto para a home (Server) quanto para o
// catálogo (Client, com busca/filtro).
"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Clock } from "lucide-react";
import { pickLocale } from "@/lib/locale-content";
import type { AcademyCourse } from "@/types/database.types";

const PALETTE = ["#315E9C", "#C89A4A", "#2F7A52", "#6A4C93", "#B5563C"];

export function CourseCard({ course, locale, index = 0 }: { course: AcademyCourse; locale: "pt" | "en"; index?: number }) {
  const t = useTranslations("academy");
  const color = PALETTE[index % PALETTE.length];
  const title = pickLocale(locale, course.title_pt, course.title_en);
  const subtitle = pickLocale(locale, course.subtitle_pt, course.subtitle_en);
  const comingSoon = course.status === "coming_soon";

  const card = (
    <div
      className={comingSoon ? undefined : "hover-card"}
      style={{
        backgroundColor: "var(--site-card)",
        borderRadius: "1rem",
        padding: "1.75rem",
        border: "1px solid var(--site-border)",
        position: "relative",
        opacity: comingSoon ? 0.85 : 1,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {comingSoon && (
        <div style={{ position: "absolute", top: "1rem", right: "1rem", backgroundColor: `${color}15`, color, padding: "0.2rem 0.625rem", borderRadius: "9999px", fontSize: "0.75rem", fontWeight: 700 }}>
          {t("catalog.comingSoon")}
        </div>
      )}
      <div
        style={{
          width: "3.5rem",
          height: "3.5rem",
          borderRadius: "0.875rem",
          marginBottom: "1rem",
          background: course.cover_image ? `url("${course.cover_image}") center/cover` : `${color}15`,
        }}
      />
      <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--site-faint)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
        {course.category} · {t(`levels.${course.level}`)}
      </div>
      <h3 style={{ fontWeight: 800, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{title}</h3>
      {subtitle && <p style={{ color: "var(--site-muted)", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "1rem", flexGrow: 1 }}>{subtitle}</p>}
      {course.estimated_hours != null && (
        <p style={{ display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.8125rem", color: "var(--site-faint)", fontWeight: 600, marginTop: "auto" }}>
          <Clock size={14} /> {t("catalog.hoursLabel", { h: course.estimated_hours })}
        </p>
      )}
    </div>
  );

  if (comingSoon) return card;

  return (
    <Link href={{ pathname: "/academy/cursos/[slug]", params: { slug: course.slug } }} style={{ textDecoration: "none", display: "block", height: "100%" }}>
      {card}
    </Link>
  );
}
