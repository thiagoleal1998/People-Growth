"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ExportPdfButton } from "../ExportPdfButton";
import { OptionalLeadCta } from "../OptionalLeadCta";
import { trackAiLabEvent } from "../track";
import { DIMENSIONS, computeMaturity, type DimensionKey, type DimensionRatings } from "./scoring";
import { DiagnosticoChart } from "./DiagnosticoChart";
import { DiagnosticoPdf } from "./DiagnosticoPdf";

const SCALE = [0, 1, 2, 3, 4] as const;

export function DiagnosticoMaturidadeTool() {
  const locale = useLocale();
  const t = useTranslations("aiLab.tools.diagnosticoMaturidade");
  const [ratings, setRatings] = useState<DimensionRatings>({});
  const [trackedCompletion, setTrackedCompletion] = useState(false);

  const answeredCount = Object.keys(ratings).length;
  const allAnswered = answeredCount === DIMENSIONS.length;
  const result = useMemo(() => computeMaturity(ratings), [ratings]);

  function setRating(key: DimensionKey, value: number) {
    setRatings((r) => {
      const next = { ...r, [key]: value };
      if (Object.keys(next).length === DIMENSIONS.length && !trackedCompletion) {
        trackAiLabEvent("diagnostico-maturidade", "completed", locale);
        setTrackedCompletion(true);
      }
      return next;
    });
  }

  const chartData = DIMENSIONS.map((key) => ({ label: t(`dimensions.${key}.label`), score: result.dimensionScores[key] }));
  const recommendations = allAnswered
    ? result.weakestDimensions
        .filter((key) => result.dimensionScores[key] < 3)
        .map((key) => t(`dimensions.${key}.tip`))
    : [];

  return (
    <div style={{ display: "grid", gap: "2rem" }} className="festina-tools-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", minWidth: 0 }}>
        <p style={{ fontSize: "0.875rem", color: "var(--site-muted)", lineHeight: 1.6 }}>{t("intro")}</p>
        {DIMENSIONS.map((key) => (
          <div key={key} style={{ backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "0.875rem", padding: "1.25rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--site-text)", marginBottom: "0.375rem" }}>{t(`dimensions.${key}.label`)}</h3>
            <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)", marginBottom: "0.875rem" }}>{t(`dimensions.${key}.description`)}</p>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {SCALE.map((value) => {
                const selected = ratings[key] === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(key, value)}
                    aria-pressed={selected}
                    title={t(`ui.scale.${value}`)}
                    style={{
                      width: "2.5rem",
                      height: "2.5rem",
                      borderRadius: "0.625rem",
                      border: selected ? "2px solid #315E9C" : "1px solid var(--site-border-strong)",
                      backgroundColor: selected ? "rgba(49, 94, 156,0.12)" : "var(--site-card)",
                      color: selected ? "#315E9C" : "var(--site-text)",
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      cursor: "pointer",
                    }}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.6875rem", color: "var(--site-faint)", marginTop: "0.375rem" }}>
              <span>{t("ui.scale.0")}</span>
              <span>{t("ui.scale.4")}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ position: "sticky", top: "1.5rem", backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "0.25rem" }}>{t("ui.resultTitle")}</h2>
          <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)", marginBottom: "1rem" }}>
            {t("ui.answeredProgress", { answered: answeredCount, total: DIMENSIONS.length })}
          </p>

          <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
            <div style={{ fontSize: "2.25rem", fontWeight: 800, color: "#315E9C" }}>{result.overallScore.toFixed(1)} <span style={{ fontSize: "1.125rem", color: "var(--site-muted)" }}>/ 4.0</span></div>
            <div style={{ fontSize: "0.9375rem", fontWeight: 700, color: "var(--site-text)" }}>{t(`levels.${result.level}.label`)}</div>
            <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)", marginTop: "0.375rem" }}>{t(`levels.${result.level}.description`)}</p>
          </div>

          <div style={{ marginBottom: "1.25rem" }}>
            <DiagnosticoChart data={chartData} />
          </div>

          {recommendations.length > 0 && (
            <div style={{ marginBottom: "1.25rem" }}>
              <h3 style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--site-text-secondary)", marginBottom: "0.5rem" }}>{t("ui.recommendationsTitle")}</h3>
              <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                {recommendations.map((rec) => (
                  <li key={rec} style={{ fontSize: "0.8125rem", color: "var(--site-muted)", lineHeight: 1.5 }}>{rec}</li>
                ))}
              </ul>
            </div>
          )}

          {allAnswered ? (
            <ExportPdfButton
              document={
                <DiagnosticoPdf
                  overallScore={result.overallScore}
                  levelLabel={t(`levels.${result.level}.label`)}
                  dimensionRows={chartData}
                  recommendations={recommendations}
                />
              }
              fileName="diagnostico-maturidade-ia.pdf"
              toolSlug="diagnostico-maturidade"
              locale={locale}
              label={t("ui.exportLabel")}
            />
          ) : (
            <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)" }}>{t("ui.incomplete")}</p>
          )}

          <div style={{ marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: "1px solid var(--site-border)" }}>
            <OptionalLeadCta serviceLabel="Festina AI Lab — Diagnóstico de Maturidade" toolSlug="diagnostico-maturidade" />
          </div>

          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginTop: "0.875rem" }}>{t("ui.noSignupDisclaimer")}</p>
        </div>
      </div>
    </div>
  );
}
