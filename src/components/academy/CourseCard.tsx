// "use client" porque usa useTranslations (hook) — mas uma Server
// Component ainda pode renderizá-lo normalmente (composição padrão do
// App Router), então serve tanto para a home (Server) quanto para o
// catálogo (Client, com busca/filtro).
"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Clock, GraduationCap } from "lucide-react";
import { pickLocale } from "@/lib/locale-content";
import type { AcademyCourse } from "@/types/database.types";

const PALETTE = ["#315E9C", "#C89A4A", "#2F7A52", "#6A4C93", "#B5563C"];

export function CourseCard({
  course,
  locale,
  index = 0,
  progressPct,
}: {
  course: AcademyCourse;
  locale: "pt" | "en";
  index?: number;
  // Estilo Udemy/Hotmart: barra de progresso no card quando usado em
  // "Meus cursos" — omitido (undefined) no catálogo/home, onde não há
  // progresso a mostrar.
  progressPct?: number;
}) {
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
        overflow: "hidden",
        border: "1px solid var(--site-border)",
        position: "relative",
        opacity: comingSoon ? 0.88 : 1,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          position: "relative",
          aspectRatio: "16 / 9",
          background: course.cover_image ? `url("${course.cover_image}") center/cover` : `linear-gradient(135deg, ${color}, ${color}cc)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {!course.cover_image && <GraduationCap size={34} color="rgba(255,255,255,0.85)" />}
        {comingSoon && (
          <div style={{ position: "absolute", top: "0.75rem", right: "0.75rem", backgroundColor: "rgba(13,27,42,0.85)", color: "white", padding: "0.2rem 0.625rem", borderRadius: "9999px", fontSize: "0.75rem", fontWeight: 700 }}>
            {t("catalog.comingSoon")}
          </div>
        )}
      </div>

      <div style={{ padding: "1.25rem 1.375rem 1.375rem", display: "flex", flexDirection: "column", flexGrow: 1 }}>
        <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap", marginBottom: "0.625rem" }}>
          <span style={{ fontSize: "0.6875rem", fontWeight: 700, color, backgroundColor: `${color}15`, padding: "0.2rem 0.5rem", borderRadius: "0.375rem", textTransform: "uppercase", letterSpacing: "0.03em" }}>
            {course.category}
          </span>
          <span style={{ fontSize: "0.6875rem", fontWeight: 700, color: "var(--site-faint)", backgroundColor: "var(--site-surface-alt)", padding: "0.2rem 0.5rem", borderRadius: "0.375rem", textTransform: "uppercase", letterSpacing: "0.03em" }}>
            {t(`levels.${course.level}`)}
          </span>
        </div>
        <h3 style={{ fontWeight: 800, fontSize: "1.0625rem", color: "var(--site-text)", marginBottom: "0.375rem", lineHeight: 1.3 }}>{title}</h3>
        {subtitle && (
          <p
            style={{
              color: "var(--site-muted)",
              fontSize: "0.875rem",
              lineHeight: 1.55,
              marginBottom: "1rem",
              flexGrow: 1,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {subtitle}
          </p>
        )}

        {progressPct != null ? (
          <div style={{ marginTop: "auto" }}>
            <div style={{ height: "0.375rem", borderRadius: "9999px", backgroundColor: "var(--site-surface-alt)", overflow: "hidden", marginBottom: "0.375rem" }}>
              <div style={{ height: "100%", width: `${Math.max(0, Math.min(100, progressPct))}%`, backgroundColor: color, borderRadius: "9999px" }} />
            </div>
            <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--site-faint)" }}>{Math.round(progressPct)}%</p>
          </div>
        ) : (
          course.estimated_hours != null && (
            <p style={{ display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.8125rem", color: "var(--site-faint)", fontWeight: 600, marginTop: "auto" }}>
              <Clock size={14} /> {t("catalog.hoursLabel", { h: course.estimated_hours })}
            </p>
          )
        )}
      </div>
    </div>
  );

  if (comingSoon) return card;

  return (
    <Link href={{ pathname: "/academy/cursos/[slug]", params: { slug: course.slug } }} style={{ textDecoration: "none", display: "block", height: "100%" }}>
      {card}
    </Link>
  );
}
