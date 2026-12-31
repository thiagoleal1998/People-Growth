"use client";

import { useEffect, useId, useState } from "react";
import { useLocale } from "next-intl";
import { Trash2, Upload } from "lucide-react";
import { ExportPdfButton } from "../ExportPdfButton";
import { PdfPreview } from "../PdfPreview";
import { useDebouncedValue } from "../use-debounced-value";
import { CompanyProfileFields } from "../CompanyProfileFields";
import { loadCompanyProfile, saveCompanyProfile, EMPTY_COMPANY_PROFILE, type CompanyProfile } from "../company-profile";
import { resizeImageFile } from "../image-resize";
import { EMPTY_RELATORIO_FOTOGRAFICO, PHOTO_GROUP_LABELS, type PhotoEntry, type PhotoGroup, type RelatorioFotograficoData } from "./types";
import { RelatorioFotograficoPdf } from "./RelatorioFotograficoPdf";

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
const GROUPS: PhotoGroup[] = ["antes", "depois", "geral"];

export function RelatorioFotograficoTool() {
  const locale = useLocale();
  const [company, setCompany] = useState<CompanyProfile>(EMPTY_COMPANY_PROFILE);
  const [data, setData] = useState<RelatorioFotograficoData>(EMPTY_RELATORIO_FOTOGRAFICO);
  const [processing, setProcessing] = useState(false);
  const clientNameId = useId();
  const locationId = useId();
  const dateId = useId();
  const notesId = useId();
  const uploadId = useId();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setCompany(loadCompanyProfile());
  }, []);

  function updateCompany(next: CompanyProfile) {
    setCompany(next);
    saveCompanyProfile(next);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setProcessing(true);
    try {
      const newPhotos: PhotoEntry[] = [];
      for (const file of files) {
        const dataUrl = await resizeImageFile(file);
        newPhotos.push({ id: crypto.randomUUID(), dataUrl, caption: "", group: "geral" });
      }
      setData((d) => ({ ...d, photos: [...d.photos, ...newPhotos] }));
    } finally {
      setProcessing(false);
      e.target.value = "";
    }
  }

  function updatePhoto(id: string, patch: Partial<PhotoEntry>) {
    setData((d) => ({ ...d, photos: d.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  }

  function removePhoto(id: string) {
    setData((d) => ({ ...d, photos: d.photos.filter((p) => p.id !== id) }));
  }

  const canExport = data.photos.length > 0;
  const debouncedCompany = useDebouncedValue(company);
  const debouncedData = useDebouncedValue(data);

  return (
    <div style={{ display: "grid", gap: "2rem" }} className="festina-tools-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", minWidth: 0 }}>
        <CompanyProfileFields company={company} onChange={updateCompany} />

        <div>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "0.875rem" }}>Cliente / local</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <div>
              <label htmlFor={clientNameId} style={labelStyle}>Cliente</label>
              <input id={clientNameId} value={data.clientName} onChange={(e) => setData({ ...data, clientName: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
            </div>
            <div>
              <label htmlFor={dateId} style={labelStyle}>Data</label>
              <input id={dateId} placeholder="dd/mm/aaaa" value={data.reportDate} onChange={(e) => setData({ ...data, reportDate: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
            </div>
          </div>
          <label htmlFor={locationId} style={labelStyle}>Local</label>
          <input id={locationId} value={data.siteLocation} onChange={(e) => setData({ ...data, siteLocation: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
        </div>

        <div>
          <label htmlFor={uploadId} style={labelStyle}>Fotos</label>
          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginBottom: "0.5rem" }}>
            Redimensionadas automaticamente no seu navegador antes de entrar no PDF — nenhuma foto é enviada a um servidor.
          </p>
          <label
            htmlFor={uploadId}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", border: "1px dashed var(--site-border-strong)", borderRadius: "0.75rem", padding: "1.25rem", cursor: "pointer", color: "var(--site-text-secondary)", fontSize: "0.875rem" }}
          >
            <Upload size={18} />
            {processing ? "Processando fotos..." : "Clique para escolher fotos"}
          </label>
          <input id={uploadId} type="file" accept="image/*" multiple onChange={handlePhotoUpload} disabled={processing} style={{ display: "none" }} />

          {data.photos.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem" }}>
              {data.photos.map((photo) => (
                <div key={photo.id} style={{ display: "grid", gridTemplateColumns: "4.5rem 1fr auto", gap: "0.625rem", alignItems: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- prévia de uma foto que já foi processada no navegador (data URL) */}
                  <img src={photo.dataUrl} alt="" style={{ width: "4.5rem", height: "4.5rem", objectFit: "cover", borderRadius: "0.5rem" }} />
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                    <input placeholder="Legenda" value={photo.caption} onChange={(e) => updatePhoto(photo.id, { caption: e.target.value })} style={inputStyle} className="site-input-focus-ring" />
                    <select value={photo.group} onChange={(e) => updatePhoto(photo.id, { group: e.target.value as PhotoGroup })} style={inputStyle} className="site-input-focus-ring">
                      {GROUPS.map((g) => (
                        <option key={g} value={g}>{PHOTO_GROUP_LABELS[g]}</option>
                      ))}
                    </select>
                  </div>
                  <button type="button" onClick={() => removePhoto(photo.id)} aria-label="Remover foto" style={{ border: "none", background: "none", color: "#ef4444", cursor: "pointer" }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor={notesId} style={labelStyle}>Observações</label>
          <textarea id={notesId} rows={3} value={data.notes} onChange={(e) => setData({ ...data, notes: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} className="site-input-focus-ring" />
        </div>
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ position: "sticky", top: "1.5rem", backgroundColor: "var(--site-card)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--site-text)", marginBottom: "0.5rem" }}>Pré-visualização</h2>
          <p style={{ fontSize: "0.8125rem", color: "var(--site-text-secondary)", marginBottom: "0.875rem" }}>
            {data.photos.length} foto(s) adicionada(s).
          </p>
          <div style={{ marginBottom: "1.5rem" }}>
            <PdfPreview document={<RelatorioFotograficoPdf company={debouncedCompany} data={debouncedData} />} />
          </div>

          {canExport ? (
            <ExportPdfButton document={<RelatorioFotograficoPdf company={company} data={data} />} fileName="relatorio-fotografico.pdf" toolSlug="relatorio-fotografico" locale={locale} label="Baixar relatório (PDF)" />
          ) : (
            <p style={{ fontSize: "0.8125rem", color: "var(--site-muted)" }}>Adicione pelo menos uma foto para gerar o PDF.</p>
          )}
          <p style={{ fontSize: "0.75rem", color: "var(--site-faint)", marginTop: "0.875rem" }}>
            Nada do que você envia aqui sai do seu navegador — o PDF é gerado localmente.
          </p>
        </div>
      </div>
    </div>
  );
}
