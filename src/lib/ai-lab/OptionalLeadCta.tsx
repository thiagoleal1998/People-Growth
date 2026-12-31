"use client";

// CTA de contato comercial opcional e não bloqueante — o resultado da
// ferramenta (diagnóstico/calculadora) já foi mostrado antes disso, sem
// nenhum cadastro. Reaproveita o /api/contact já existente (mesma tabela
// leads, mesmo honeypot/rate-limit) em vez de criar um endpoint novo só
// pra isso — ver src/components/ContactForm.tsx para o mesmo padrão.
import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { trackAiLabEvent } from "./track";
import { trackConversion } from "@/lib/analytics-events";

export function OptionalLeadCta({ serviceLabel, toolSlug }: { serviceLabel: string; toolSlug: string }) {
  const locale = useLocale();
  const t = useTranslations("aiLab.leadCta");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [website, setWebsite] = useState("");
  const [renderedAt] = useState(() => Date.now());
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "transparent", color: "#315E9C", padding: "0.75rem 0", border: "none", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer" }}
      >
        {t("openButton")} <ArrowRight size={15} />
      </button>
    );
  }

  if (status === "success") {
    return <p style={{ fontSize: "0.875rem", color: "var(--site-text)", fontWeight: 600 }}>{t("success")}</p>;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, service: serviceLabel, website, renderedAt }),
      });
      if (res.ok) {
        setStatus("success");
        trackAiLabEvent(toolSlug, "lead_submitted", locale);
        trackConversion("contact_form");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "0.5rem 0.75rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--site-border-strong)",
    fontSize: "0.8125rem",
    color: "var(--site-text)",
    backgroundColor: "var(--site-card)",
    boxSizing: "border-box" as const,
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginTop: "0.5rem" }}>
      <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)" }}>{t("description")}</p>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
      />
      <input id={nameId} required placeholder={t("name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
      <input id={emailId} type="email" required placeholder={t("email")} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
      <input id={phoneId} placeholder={t("phone")} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
      <button
        type="submit"
        disabled={status === "loading"}
        style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.625rem 1rem", borderRadius: "0.625rem", fontWeight: 700, fontSize: "0.8125rem", border: "none", cursor: status === "loading" ? "not-allowed" : "pointer", opacity: status === "loading" ? 0.7 : 1 }}
      >
        {status === "loading" ? t("sending") : t("submit")}
      </button>
      {status === "error" && <p style={{ fontSize: "0.75rem", color: "#ef4444" }}>{t("error")}</p>}
    </form>
  );
}
