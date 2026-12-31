"use client";

import { useEffect, useId, useState } from "react";
import { useLocale } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { ExportPdfButton } from "../ExportPdfButton";
import { PdfPreview } from "../PdfPreview";
import { useDebouncedValue } from "../use-debounced-value";
import { CompanyProfileFields } from "../CompanyProfileFields";
import { loadCompanyProfile, saveCompanyProfile, EMPTY_COMPANY_PROFILE, type CompanyProfile } from "../company-profile";
import { EMPTY_ORCAMENTO, orcamentoSubtotal, orcamentoTotal, type OrcamentoData, type OrcamentoItem } from "./types";
import { OrcamentoPdf } from "./OrcamentoPdf";
import { formatCurrencyBRL } from "../shared-pdf";

// Chave lida pela Ordem de Serviço para "reaproveitar dados do orçamento"
// (ver src/lib/festina-tools/ordem-de-servico/OrdemServicoTool.tsx) — sem
// backend/conta de usuário, o handoff entre as duas ferramentas é só isso.
export const LAST_ORCAMENTO_KEY = "festina-tools:last-orcamento";

function newItem(): OrcamentoItem {
  return { id: crypto.randomUUID(), description: "", quantity: 1, unitPrice: 0 };
}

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

export function OrcamentoTool() {
  const locale = useLocale();
  const [company, setCompany] = useState<CompanyProfile>(EMPTY_COMPANY_PROFILE);
  const [data, setData] = useState<OrcamentoData>(EMPTY_ORCAMENTO);
  const clientNameId = useId();
  const clientDocId = useId();
  const clientContactId = useId();
  const discountId = useId();
  const validityId = useId();
  const paymentId = useId();
  const notesId = useId();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setCompany(loadCompanyProfile());
  }, []);

  function updateCompany(next: CompanyProfile) {
    setCompany(next);
    saveCompanyProfile(next);
  }

  function updateItem(id: string, patch: Partial<OrcamentoItem>) {
    setData((d) => ({ ...d, items: d.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) }));
  }

  function removeItem(id: string) {
    setData((d) => ({ ...d, items: d.items.filter((item) => item.id !== id) }));
  }

  function addItem() {
    setData((d) => ({ ...d, items: [...d.items, newItem()] }));
  }

  function handleExportClick() {
    try {
      window.localStorage.setItem(
        LAST_ORCAMENTO_KEY,
        JSON.stringify({ clientName: data.clientName, clientDocument: data.clientDocument, clientContact: data.clientContact, items: data.items })
      );
    } catch {
      // localStorage indisponível — a Ordem de Serviço simplesmente não vai ter o que reaproveitar
    }
  }

  const subtotal = orcamentoSubtotal(data.items);
  const total = orcamentoTotal(data);
  const canExport = data.items.length > 0 && data.items.some((i) => i.description.trim());
  const debouncedCompany = useDebouncedValue(company);
  const debouncedData = useDebouncedValue(data);

  return (
    <div style={{ display: "grid", gap: "2rem" }} className="festina-tools-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", minWidth: 0 }}>
        <CompanyProfileFields company={company} onChange={updateCompany} />

        <div>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "0.875rem" }}>Dados do cliente</h2>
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
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.875rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)" }}>Itens</h2>
            <button type="button" onClick={addItem} style={{ display: "flex", alignItems: "center", gap: "0.375rem", border: "1px solid var(--site-border-strong)", background: "none", color: "var(--site-text)", padding: "0.4rem 0.75rem", borderRadius: "0.5rem", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}>
              <Plus size={14} /> Adicionar item
            </button>
          </div>

          {data.items.length === 0 && <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)" }}>Nenhum item ainda — clique em &quot;Adicionar item&quot;.</p>}

          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            {data.items.map((item) => (
              <div key={item.id} style={{ display: "grid", gridTemplateColumns: "1fr 4.5rem 6rem auto", gap: "0.5rem", alignItems: "start" }}>
                <input placeholder="Descrição" value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
                <input type="number" min={0} placeholder="Qtd." value={item.quantity} onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
                <input type="number" min={0} step="0.01" placeholder="Valor unit." value={item.unitPrice} onChange={(e) => updateItem(item.id, { unitPrice: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
                <button type="button" onClick={() => removeItem(item.id)} aria-label="Remover item" style={{ border: "none", background: "none", color: "#ef4444", cursor: "pointer", padding: "0.625rem" }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div>
            <label htmlFor={discountId} style={labelStyle}>Desconto (%)</label>
            <input id={discountId} type="number" min={0} max={100} value={data.discountPercent} onChange={(e) => setData({ ...data, discountPercent: Number(e.target.value) || 0 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
          <div>
            <label htmlFor={validityId} style={labelStyle}>Validade (dias)</label>
            <input id={validityId} type="number" min={1} value={data.validityDays} onChange={(e) => setData({ ...data, validityDays: Number(e.target.value) || 1 })} style={inputStyle} className="site-input-focus-ring" />
          </div>
        </div>

        <div>
          <label htmlFor={paymentId} style={labelStyle}>Condições de pagamento</label>
          <input id={paymentId} placeholder="Ex.: 50% na aprovação, 50% na entrega" value={data.paymentTerms} onChange={(e) => setData({ ...data, paymentTerms: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
        </div>
        <div>
          <label htmlFor={notesId} style={labelStyle}>Observações</label>
          <textarea id={notesId} rows={3} value={data.notes} onChange={(e) => setData({ ...data, notes: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ position: "sticky", top: "1.5rem", backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "1rem" }}>Resumo</h2>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--site-text-secondary)", marginBottom: "0.5rem" }}>
            <span>Subtotal</span>
            <span>{formatCurrencyBRL(subtotal)}</span>
          </div>
          {data.discountPercent > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--site-text-secondary)", marginBottom: "0.5rem" }}>
              <span>Desconto ({data.discountPercent}%)</span>
              <span>-{formatCurrencyBRL(subtotal - total)}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.125rem", fontWeight: 800, color: "var(--site-text)", borderTop: "1px solid var(--site-border)", paddingTop: "0.75rem", marginTop: "0.5rem", marginBottom: "1.5rem" }}>
            <span>Total</span>
            <span>{formatCurrencyBRL(total)}</span>
          </div>

          <h3 style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--site-text-secondary)", marginBottom: "0.625rem" }}>Pré-visualização</h3>
          <div style={{ marginBottom: "1.5rem" }}>
            <PdfPreview document={<OrcamentoPdf company={debouncedCompany} data={debouncedData} />} />
          </div>

          {canExport ? (
            <div onClick={handleExportClick}>
              <ExportPdfButton document={<OrcamentoPdf company={company} data={data} />} fileName="orcamento.pdf" toolSlug="orcamento" locale={locale} label="Baixar orçamento (PDF)" />
            </div>
          ) : (
            <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)" }}>Adicione pelo menos um item com descrição para gerar o PDF.</p>
          )}
          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginTop: "0.875rem" }}>
            Nada do que você digita aqui é enviado para nenhum servidor — o PDF é gerado direto no seu navegador.
          </p>
        </div>
      </div>
    </div>
  );
}
