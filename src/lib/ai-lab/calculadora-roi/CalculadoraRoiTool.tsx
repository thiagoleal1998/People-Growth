"use client";

import { useId, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ExportPdfButton } from "../ExportPdfButton";
import { OptionalLeadCta } from "../OptionalLeadCta";
import { trackAiLabEvent } from "../track";
import { EMPTY_ROI_INPUTS, computeRoi, type RoiInputs } from "./calc";
import { CalculadoraRoiChart } from "./CalculadoraRoiChart";
import { CalculadoraRoiPdf } from "./CalculadoraRoiPdf";

const inputStyle = {
  width: "100%",
  padding: "0.625rem 0.875rem",
  borderRadius: "0.625rem",
  border: "1px solid var(--site-border-strong)",
  fontSize: "0.875rem",
  color: "var(--site-text)",
  outline: "none",
  backgroundColor: "var(--site-card)",
  boxSizing: "border-box" as const,
};

const labelStyle = { display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" };

function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number.isFinite(value) ? value : 0);
}

export function CalculadoraRoiTool() {
  const locale = useLocale();
  const t = useTranslations("aiLab.tools.calculadoraRoi");
  const [inputs, setInputs] = useState<RoiInputs>(EMPTY_ROI_INPUTS);
  const [tracked, setTracked] = useState(false);
  const headcountId = useId();
  const hoursId = useId();
  const daysId = useId();
  const hourlyCostId = useId();
  const implementationId = useId();
  const maintenanceId = useId();
  const utilizationId = useId();

  function isMeaningful(i: RoiInputs): boolean {
    return i.headcount > 0 && i.hoursSavedPerPersonPerDay > 0 && i.hourlyCost > 0;
  }

  function update(patch: Partial<RoiInputs>) {
    setInputs((i) => {
      const next = { ...i, ...patch };
      if (isMeaningful(next) && !tracked) {
        trackAiLabEvent("calculadora-roi", "completed", locale);
        setTracked(true);
      }
      return next;
    });
  }

  const result = useMemo(() => computeRoi(inputs), [inputs]);
  const hasMeaningfulInput = isMeaningful(inputs);

  const valueChartData = [
    { label: t("ui.chart.grossValue"), value: Math.max(0, result.monthlyGrossValue) },
    { label: t("ui.chart.maintenance"), value: inputs.monthlyMaintenanceCost },
    { label: t("ui.chart.netBenefit"), value: Math.max(0, result.monthlyNetBenefit) },
  ];

  return (
    <div style={{ display: "grid", gap: "2rem" }} className="festina-tools-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", minWidth: 0 }}>
        <p style={{ fontSize: "0.875rem", color: "var(--site-muted)", lineHeight: 1.6 }}>{t("intro")}</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div>
            <label htmlFor={headcountId} style={labelStyle}>{t("form.headcount")}</label>
            <input id={headcountId} type="number" min={1} value={inputs.headcount} onChange={(e) => update({ headcount: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={hoursId} style={labelStyle}>{t("form.hoursSavedPerDay")}</label>
            <input id={hoursId} type="number" min={0} step="0.5" value={inputs.hoursSavedPerPersonPerDay} onChange={(e) => update({ hoursSavedPerPersonPerDay: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={daysId} style={labelStyle}>{t("form.businessDays")}</label>
            <input id={daysId} type="number" min={1} max={31} value={inputs.businessDaysPerMonth} onChange={(e) => update({ businessDaysPerMonth: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={hourlyCostId} style={labelStyle}>{t("form.hourlyCost")}</label>
            <input id={hourlyCostId} type="number" min={0} step="0.01" value={inputs.hourlyCost} onChange={(e) => update({ hourlyCost: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={implementationId} style={labelStyle}>{t("form.implementationCost")}</label>
            <input id={implementationId} type="number" min={0} step="0.01" value={inputs.implementationCost} onChange={(e) => update({ implementationCost: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={maintenanceId} style={labelStyle}>{t("form.maintenanceCost")}</label>
            <input id={maintenanceId} type="number" min={0} step="0.01" value={inputs.monthlyMaintenanceCost} onChange={(e) => update({ monthlyMaintenanceCost: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
        </div>
        <div>
          <label htmlFor={utilizationId} style={labelStyle}>{t("form.capacityUtilization")} ({inputs.capacityUtilizationPct}%)</label>
          <input
            id={utilizationId}
            type="range"
            min={0}
            max={100}
            value={inputs.capacityUtilizationPct}
            onChange={(e) => update({ capacityUtilizationPct: Number(e.target.value) })}
            style={{ width: "100%" }}
          />
          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginTop: "0.25rem" }}>{t("form.capacityUtilizationHint")}</p>
        </div>
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ position: "sticky", top: "1.5rem", backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "1rem" }}>{t("ui.resultTitle")}</h2>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--site-muted)" }}>{t("ui.hoursFreedGross")}</div>
              <div style={{ fontSize: "1.0625rem", fontWeight: 800, color: "var(--site-text)" }}>{result.totalMonthlyHoursFreed.toFixed(0)}h</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--site-muted)" }}>{t("ui.hoursFreedUsable")}</div>
              <div style={{ fontSize: "1.0625rem", fontWeight: 800, color: "var(--site-text)" }}>{result.usableMonthlyHoursFreed.toFixed(0)}h</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--site-muted)" }}>{t("ui.annualValue")}</div>
              <div style={{ fontSize: "1.0625rem", fontWeight: 800, color: "#315E9C" }}>{formatBRL(result.annualGrossValue)}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--site-muted)" }}>{t("ui.payback")}</div>
              <div style={{ fontSize: "1.0625rem", fontWeight: 800, color: "var(--site-text)" }}>{result.paybackMonths != null ? t("ui.paybackMonths", { months: result.paybackMonths }) : "—"}</div>
            </div>
          </div>

          <div style={{ marginBottom: "1.25rem" }}>
            <CalculadoraRoiChart data={valueChartData} />
          </div>

          {hasMeaningfulInput ? (
            <ExportPdfButton
              document={<CalculadoraRoiPdf inputs={inputs} result={result} />}
              fileName="calculadora-roi-ia.pdf"
              toolSlug="calculadora-roi"
              locale={locale}
              label={t("ui.exportLabel")}
            />
          ) : (
            <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)" }}>{t("ui.incomplete")}</p>
          )}

          <div style={{ marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: "1px solid var(--site-border)" }}>
            <OptionalLeadCta serviceLabel="Festina AI Lab — Calculadora de ROI" toolSlug="calculadora-roi" />
          </div>

          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginTop: "0.875rem" }}>{t("ui.disclaimer")}</p>
        </div>
      </div>
    </div>
  );
}
