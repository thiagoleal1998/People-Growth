"use client";

import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { trackConversion } from "@/lib/analytics-events";

interface ContactFormProps {
  serviceDefault?: string;
  compact?: boolean;
}

export function ContactForm({ serviceDefault = "", compact = false }: ContactFormProps) {
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const serviceId = useId();
  const messageId = useId();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: serviceDefault,
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "rate-limited">("idle");
  const [website, setWebsite] = useState(""); // honeypot — real users never fill this
  const [renderedAt] = useState(() => Date.now());

  const inputStyle = {
    width: "100%",
    padding: compact ? "0.625rem 0.875rem" : "0.75rem 1rem",
    borderRadius: "0.625rem",
    border: "1px solid var(--site-border-strong)",
    fontSize: "0.9rem",
    color: "var(--site-text)",
    outline: "none",
    backgroundColor: "var(--site-card)",
    boxSizing: "border-box" as const,
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, website, renderedAt }),
      });
      if (res.ok) {
        setStatus("success");
        trackConversion("contact_form");
        setForm({ name: "", email: "", phone: "", service: "", message: "" });
      } else if (res.status === 429) {
        setStatus("rate-limited");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div style={{ backgroundColor: "rgba(200, 154, 74,0.1)", border: "1px solid rgba(200, 154, 74,0.3)", borderRadius: "0.875rem", padding: "2rem", textAlign: "center" }}>
        <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>✅</div>
        <h3 style={{ fontWeight: 700, color: "var(--site-text)", marginBottom: "0.5rem" }}>Mensagem enviada!</h3>
        <p style={{ color: "var(--site-text-secondary)", fontSize: "0.9rem" }}>Em breve entraremos em contato. Obrigado!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Honeypot — hidden from real users, bots tend to fill every field */}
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

      <div style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "1fr 1fr", gap: "0.75rem" }}>
        <div>
          <label htmlFor={nameId} style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" }}>
            Nome completo *
          </label>
          <input
            id={nameId}
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Seu nome"
            className="site-input-focus-ring" style={inputStyle}
          />
        </div>
        <div>
          <label htmlFor={emailId} style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" }}>
            E-mail *
          </label>
          <input
            id={emailId}
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="seu@email.com"
            className="site-input-focus-ring" style={inputStyle}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "1fr 1fr", gap: "0.75rem" }}>
        <div>
          <label htmlFor={phoneId} style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" }}>
            WhatsApp
          </label>
          <input
            id={phoneId}
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="(11) 99999-9999"
            className="site-input-focus-ring" style={inputStyle}
          />
        </div>
        <div>
          <label htmlFor={serviceId} style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" }}>
            Assunto / Serviço
          </label>
          <select
            id={serviceId}
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
            className="site-input-focus-ring" style={inputStyle}
          >
            <option value="">Selecione...</option>
            <option>Consultoria Estratégica</option>
            <option>Marketing Digital</option>
            <option>Growth Hacking</option>
            <option>Business Intelligence</option>
            <option>Inteligência Artificial</option>
            <option>Treinamentos Corporativos</option>
            <option>Mentoria</option>
            <option>Outro</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={messageId} style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" }}>
          Mensagem *
        </label>
        <textarea
          id={messageId}
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Conte um pouco sobre seu projeto ou desafio..."
          rows={compact ? 3 : 5}
          className="site-input-focus-ring"
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </div>

      {status === "error" && (
        <p style={{ color: "#ef4444", fontSize: "0.8125rem" }}>Algo deu errado. Tente novamente.</p>
      )}
      {status === "rate-limited" && (
        <p style={{ color: "#ef4444", fontSize: "0.8125rem" }}>Muitas tentativas por aqui. Tente novamente mais tarde.</p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="hover-cta"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          backgroundColor: "#315E9C",
          color: "white",
          padding: "0.875rem 1.5rem",
          borderRadius: "0.75rem",
          fontWeight: 700,
          fontSize: "0.9375rem",
          border: "none",
          cursor: status === "loading" ? "not-allowed" : "pointer",
          opacity: status === "loading" ? 0.8 : 1,
        }}
      >
        {status === "loading" ? (
          <>
            <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
            Enviando...
          </>
        ) : (
          "Enviar mensagem"
        )}
      </button>
    </form>
  );
}
