"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { CourseCard } from "@/components/academy/CourseCard";
import { pickLocale } from "@/lib/locale-content";
import type { AcademyCourse } from "@/types/database.types";

const selectStyle = {
  padding: "0.625rem 0.875rem",
  borderRadius: "0.625rem",
  border: "1px solid var(--site-border-strong)",
  fontSize: "0.9rem",
  color: "var(--site-text)",
  backgroundColor: "var(--site-card)",
};

export function CatalogClient() {
  const t = useTranslations("academy");
  const locale = useLocale() === "en" ? "en" : "pt";
  const [courses, setCourses] = useState<AcademyCourse[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");

  useEffect(() => {
    fetch("/api/academy/courses")
      .then((r) => r.json())
      .then((d) => setCourses(d.courses ?? []))
      .catch(() => {});
  }, []);

  const categories = useMemo(() => Array.from(new Set(courses.map((c) => c.category))).sort(), [courses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (category && c.category !== category) return false;
      if (level && c.level !== level) return false;
      if (q) {
        const title = (pickLocale(locale, c.title_pt, c.title_en) ?? "").toLowerCase();
        const desc = (pickLocale(locale, c.description_pt, c.description_en) ?? "").toLowerCase();
        if (!title.includes(q) && !desc.includes(q)) return false;
      }
      return true;
    });
  }, [courses, search, category, level, locale]);

  return (
    <>
      <section style={{ background: "linear-gradient(135deg, #0d1b2a, #1a1f3e)", paddingTop: "3.5rem", paddingBottom: "3.5rem", color: "white", textAlign: "center" }}>
        <div className="container-xl" style={{ maxWidth: "640px", margin: "0 auto" }}>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, marginBottom: "1rem" }}>{t("catalog.title")}</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.0625rem", lineHeight: 1.7 }}>{t("catalog.subtitle")}</p>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: "var(--site-surface-alt)" }}>
        <div className="container-xl">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "2rem" }}>
            <div style={{ position: "relative", flexGrow: 1, minWidth: "220px" }}>
              <Search size={16} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--site-faint)" }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("catalog.searchPlaceholder")}
                style={{ ...selectStyle, width: "100%", paddingLeft: "2.25rem", boxSizing: "border-box" }}
              />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={selectStyle}>
              <option value="">{t("catalog.categoryAll")}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} style={selectStyle}>
              <option value="">{t("catalog.levelAll")}</option>
              <option value="beginner">{t("levels.beginner")}</option>
              <option value="intermediate">{t("levels.intermediate")}</option>
              <option value="advanced">{t("levels.advanced")}</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--site-faint)" }}>{t("catalog.noResults")}</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: "1.25rem" }}>
              {filtered.map((course, i) => (
                <CourseCard key={course.id} course={course} locale={locale} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
