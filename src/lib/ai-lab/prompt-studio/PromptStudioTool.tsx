"use client";

import { useEffect, useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Copy, Download, Check } from "lucide-react";
import { trackAiLabEvent } from "../track";
import { consumePromptStudioPrefill } from "../prompt-studio-handoff";
import { EMPTY_PROMPT_STUDIO_DATA, PROMPT_CATEGORIES, type PromptStudioData } from "./types";
import { buildPrompt } from "./template";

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

export function PromptStudioTool() {
  const locale = useLocale();
  const t = useTranslations("aiLab.tools.promptStudio.form");
  const tCat = useTranslations("aiLab.categories");
  const [data, setData] = useState<PromptStudioData>(EMPTY_PROMPT_STUDIO_DATA);
  const [copied, setCopied] = useState(false);
  const categoryId = useId();
  const roleId = useId();
  const goalId = useId();
  const audienceId = useId();
  const contextId = useId();
  const personaId = useId();
  const toneId = useId();
  const formatId = useId();
  const constraintsId = useId();
  const qualityId = useId();
  const targetToolId = useId();

  useEffect(() => {
    const prefill = consumePromptStudioPrefill();
    if (prefill) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- consumo único de handoff via sessionStorage, só existe no cliente
      setData((d) => ({ ...d, context: prefill }));
    }
  }, []);

  function update(patch: Partial<PromptStudioData>) {
    setData((d) => ({ ...d, ...patch }));
  }

  const prompt = buildPrompt(data);
  const canUse = prompt.trim().length > 0;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      trackAiLabEvent("prompt-studio", "completed", locale);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard indisponível (navegador antigo/permissão negada) — segue sem copiar
    }
  }

  function handleDownload() {
    const blob = new Blob([prompt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prompt.txt";
    a.click();
    URL.revokeObjectURL(url);
    trackAiLabEvent("prompt-studio", "completed", locale);
  }

  return (
    <div style={{ display: "grid", gap: "2rem" }} className="festina-tools-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", minWidth: 0 }}>
        <div>
          <label htmlFor={categoryId} style={labelStyle}>{t("category")}</label>
          <select id={categoryId} value={data.category} onChange={(e) => update({ category: e.target.value as PromptStudioData["category"] })} style={inputStyle} className="site-input-focus-ring">
            <option value="">{t("categoryPlaceholder")}</option>
            {PROMPT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{tCat(c)}</option>
            ))}
          </select>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div>
            <label htmlFor={personaId} style={labelStyle}>{t("aiPersona")}</label>
            <input id={personaId} value={data.aiPersona} onChange={(e) => update({ aiPersona: e.target.value })} placeholder={t("aiPersonaPlaceholder")} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={roleId} style={labelStyle}>{t("role")}</label>
            <input id={roleId} value={data.role} onChange={(e) => update({ role: e.target.value })} placeholder={t("rolePlaceholder")} style={inputStyle} className="site-input-focus-ring" />
          </div>
        </div>
        <div>
          <label htmlFor={goalId} style={labelStyle}>{t("goal")} *</label>
          <textarea id={goalId} rows={2} value={data.goal} onChange={(e) => update({ goal: e.target.value })} placeholder={t("goalPlaceholder")} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={audienceId} style={labelStyle}>{t("audience")}</label>
          <input id={audienceId} value={data.audience} onChange={(e) => update({ audience: e.target.value })} placeholder={t("audiencePlaceholder")} style={inputStyle} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={contextId} style={labelStyle}>{t("context")}</label>
          <textarea id={contextId} rows={3} value={data.context} onChange={(e) => update({ context: e.target.value })} placeholder={t("contextPlaceholder")} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div>
            <label htmlFor={toneId} style={labelStyle}>{t("tone")}</label>
            <input id={toneId} value={data.tone} onChange={(e) => update({ tone: e.target.value })} placeholder={t("tonePlaceholder")} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={formatId} style={labelStyle}>{t("outputFormat")}</label>
            <input id={formatId} value={data.outputFormat} onChange={(e) => update({ outputFormat: e.target.value })} placeholder={t("outputFormatPlaceholder")} style={inputStyle} className="site-input-focus-ring" />
          </div>
        </div>
        <div>
          <label htmlFor={constraintsId} style={labelStyle}>{t("constraints")}</label>
          <textarea id={constraintsId} rows={2} value={data.constraints} onChange={(e) => update({ constraints: e.target.value })} placeholder={t("constraintsPlaceholder")} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={qualityId} style={labelStyle}>{t("qualityCriteria")}</label>
          <textarea id={qualityId} rows={2} value={data.qualityCriteria} onChange={(e) => update({ qualityCriteria: e.target.value })} placeholder={t("qualityCriteriaPlaceholder")} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={targetToolId} style={labelStyle}>{t("targetTool")}</label>
          <input id={targetToolId} value={data.targetTool} onChange={(e) => update({ targetTool: e.target.value })} placeholder={t("targetToolPlaceholder")} style={inputStyle} className="site-input-focus-ring" />
        </div>
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ position: "sticky", top: "1.5rem", backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "1rem" }}>{t("previewTitle")}</h2>
          <textarea
            readOnly
            value={canUse ? prompt : t("previewEmpty")}
            rows={14}
            style={{ ...inputStyle, resize: "vertical", fontFamily: "monospace", fontSize: "0.8125rem", lineHeight: 1.6, color: canUse ? "var(--site-text)" : "var(--site-muted)", marginBottom: "1.25rem" }}
          />
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={!canUse}
              onClick={handleCopy}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.75rem 1.25rem", borderRadius: "0.75rem", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: canUse ? "pointer" : "not-allowed", opacity: canUse ? 1 : 0.6 }}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? t("copied") : t("copy")}
            </button>
            <button
              type="button"
              disabled={!canUse}
              onClick={handleDownload}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "transparent", color: "var(--site-text)", padding: "0.75rem 1.25rem", borderRadius: "0.75rem", fontWeight: 700, fontSize: "0.875rem", border: "1px solid var(--site-border-strong)", cursor: canUse ? "pointer" : "not-allowed", opacity: canUse ? 1 : 0.6 }}
            >
              <Download size={16} /> {t("download")}
            </button>
          </div>
          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginTop: "0.875rem" }}>{t("disclaimer")}</p>
        </div>
      </div>
    </div>
  );
}
