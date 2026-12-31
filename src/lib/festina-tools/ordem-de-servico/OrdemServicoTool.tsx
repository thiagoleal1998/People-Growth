"use client";

import { useEffect, useId, useState } from "react";
import { useLocale } from "next-intl";
import { ArrowDownToLine } from "lucide-react";
import { ExportPdfButton } from "../ExportPdfButton";
import { PdfPreview } from "../PdfPreview";
import { useDebouncedValue } from "../use-debounced-value";
import { CompanyProfileFields } from "../CompanyProfileFields";
import { loadCompanyProfile, saveCompanyProfile, EMPTY_COMPANY_PROFILE, type CompanyProfile } from "../company-profile";
import { LAST_ORCAMENTO_KEY } from "../orcamento/OrcamentoTool";
import type { OrcamentoItem } from "../orcamento/types";
import { EMPTY_ORDEM_SERVICO, type OrdemServicoData } from "./types";
import { OrdemServicoPdf } from "./OrdemServicoPdf";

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

function readLastOrcamento(): { clientName: string; clientDocument: string; clientContact: string; items: OrcamentoItem[] } | null {
  try {
    const raw = window.localStorage.getItem(LAST_ORCAMENTO_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function OrdemServicoTool() {
  const locale = useLocale();
  const [company, setCompany] = useState<CompanyProfile>(EMPTY_COMPANY_PROFILE);
  const [data, setData] = useState<OrdemServicoData>(EMPTY_ORDEM_SERVICO);
  const [hasLastOrcamento, setHasLastOrcamento] = useState(false);
  const clientNameId = useId();
  const clientDocId = useId();
  const clientContactId = useId();
  const descriptionId = useId();
  const materialsId = useId();
  const responsibleId = useId();
  const deadlineId = useId();
  const notesId = useId();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setCompany(loadCompanyProfile());
    setHasLastOrcamento(!!readLastOrcamento());
  }, []);

  function updateCompany(next: CompanyProfile) {
    setCompany(next);
    saveCompanyProfile(next);
  }

  function importFromOrcamento() {
    const last = readLastOrcamento();
    if (!last) return;
    const itemsSummary = last.items.map((i) => `• ${i.description} (qtd. ${i.quantity})`).join("\n");
    setData((d) => ({
      ...d,
      clientName: last.clientName,
      clientDocument: last.clientDocument,
      clientContact: last.clientContact,
      serviceDescription: d.serviceDescription || itemsSummary,
    }));
  }

  const canExport = data.clientName.trim() && data.serviceDescription.trim();
  const debouncedCompany = useDebouncedValue(company);
  const debouncedData = useDebouncedValue(data);

  return (
    <div style={{ display: "grid", gap: "2rem" }} className="festina-tools-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", minWidth: 0 }}>
        <CompanyProfileFields company={company} onChange={updateCompany} />

        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.875rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)" }}>Dados do cliente</h2>
            {hasLastOrcamento && (
              <button type="button" onClick={importFromOrcamento} style={{ display: "flex", alignItems: "center", gap: "0.375rem", border: "1px solid var(--site-border-strong)", background: "none", color: "var(--site-text)", padding: "0.4rem 0.75rem", borderRadius: "0.5rem", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}>
                <ArrowDownToLine size={14} /> Usar dados do último orçamento
              </button>
            )}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <div>
              <label htmlFor={clientNameId} style={labelStyle}>Nome / Empresa *</label>
              <input id={clientNameId} value={data.clientName} onChange={(e) => setData({ ...data, clientName: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
            </div>
            <div>
              <label htmlFor={clientDocId} style={labelStyle}>CPF/CNPJ</label>
              <input id={clientDocId} value={data.clientDocument} onChange={(e) => setData({ ...data, clientDocument: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
            </div>
          </div>
          <label htmlFor={clientContactId} style={labelStyle}>Contato (e-mail/telefone)</label>
          <input id={clientContactId} value={data.clientContact} onChange={(e) => setData({ ...data, clientContact: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
        </div>

        <div>
          <label htmlFor={descriptionId} style={labelStyle}>Descrição do serviço *</label>
          <textarea id={descriptionId} rows={4} value={data.serviceDescription} onChange={(e) => setData({ ...data, serviceDescription: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={materialsId} style={labelStyle}>Materiais utilizados</label>
          <textarea id={materialsId} rows={2} value={data.materials} onChange={(e) => setData({ ...data, materials: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div>
            <label htmlFor={responsibleId} style={labelStyle}>Responsável técnico</label>
            <input id={responsibleId} value={data.responsible} onChange={(e) => setData({ ...data, responsible: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={deadlineId} style={labelStyle}>Prazo</label>
            <input id={deadlineId} placeholder="Ex.: 5 dias úteis" value={data.deadline} onChange={(e) => setData({ ...data, deadline: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
          </div>
        </div>
        <div>
          <label htmlFor={notesId} style={labelStyle}>Observações</label>
          <textarea id={notesId} rows={3} value={data.notes} onChange={(e) => setData({ ...data, notes: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ position: "sticky", top: "1.5rem", backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "0.875rem" }}>Pré-visualização</h2>
          <div style={{ marginBottom: "1.5rem" }}>
            <PdfPreview document={<OrdemServicoPdf company={debouncedCompany} data={debouncedData} />} />
          </div>

          {canExport ? (
            <ExportPdfButton document={<OrdemServicoPdf company={company} data={data} />} fileName="ordem-de-servico.pdf" toolSlug="ordem-de-servico" locale={locale} label="Baixar ordem de serviço (PDF)" />
          ) : (
            <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)" }}>Preencha o nome do cliente e a descrição do serviço para gerar o PDF.</p>
          )}
          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginTop: "0.875rem" }}>
            Nada do que você digita aqui é enviado para nenhum servidor — o PDF é gerado direto no seu navegador.
          </p>
        </div>
      </div>
    </div>
  );
}
