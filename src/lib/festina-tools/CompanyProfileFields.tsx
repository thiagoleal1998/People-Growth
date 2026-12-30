"use client";

// Campos de "dados da empresa" compartilhados pelas 3 ferramentas — o
// mesmo perfil (salvo em localStorage, ver company-profile.ts) aparece
// em todas, então o visitante preenche uma vez só por navegador.
import { useId } from "react";
import { fileToDataUrl, type CompanyProfile } from "./company-profile";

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

export function CompanyProfileFields({ company, onChange }: { company: CompanyProfile; onChange: (next: CompanyProfile) => void }) {
  const nameId = useId();
  const docId = useId();
  const emailId = useId();
  const phoneId = useId();
  const addressId = useId();
  const logoId = useId();

  async function handleLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    onChange({ ...company, logoDataUrl: dataUrl });
  }

  return (
    <div>
      <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "0.875rem" }}>Dados da sua empresa</h2>
      <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginBottom: "0.875rem" }}>
        Fica salvo só neste navegador — preencha uma vez e reaproveite em qualquer ferramenta do Festina Tools.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
        <div>
          <label htmlFor={nameId} style={labelStyle}>Nome / Razão social</label>
          <input id={nameId} value={company.name} onChange={(e) => onChange({ ...company, name: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={docId} style={labelStyle}>CNPJ/CPF</label>
          <input id={docId} value={company.document} onChange={(e) => onChange({ ...company, document: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
        <div>
          <label htmlFor={emailId} style={labelStyle}>E-mail</label>
          <input id={emailId} type="email" value={company.email} onChange={(e) => onChange({ ...company, email: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={phoneId} style={labelStyle}>Telefone</label>
          <input id={phoneId} value={company.phone} onChange={(e) => onChange({ ...company, phone: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
        </div>
      </div>
      <label htmlFor={addressId} style={labelStyle}>Endereço</label>
      <input id={addressId} value={company.address} onChange={(e) => onChange({ ...company, address: e.target.value })} style={{ ...inputStyle, marginBottom: "0.75rem" }} className="site-input-focus-ring" />
      <label htmlFor={logoId} style={labelStyle}>Logo (opcional, aparece no PDF)</label>
      <input id={logoId} type="file" accept="image/png,image/jpeg" onChange={handleLogo} style={{ fontSize: "0.8125rem", color: "var(--site-text-secondary)" }} />
      {company.logoDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- prévia local de uma logo que nunca sai do navegador (data URL), não faz sentido pelo Image Optimization do Next
        <img src={company.logoDataUrl} alt="Prévia da logo" style={{ height: "2.5rem", marginTop: "0.5rem", display: "block" }} />
      )}
    </div>
  );
}
