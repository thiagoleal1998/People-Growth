"use client";

import { useEffect, useState } from "react";
import { X, Download, Loader2 } from "lucide-react";
import { alertDialog } from "@/components/admin/dialog-store";
import { ViewsTrendChart } from "@/components/admin/ViewsTrendChart";

type GeneralReportData = {
  totalViews: number;
  uniqueVisitors: number;
  totalClicks: number;
  ctr: number;
  avgScrollDepth: number | null;
  dailyViews: { date: string; views: number }[];
  topPages: { label: string; views: number; uniques: number }[];
  topSources: { label: string; views: number; uniques: number }[];
  topLocations: { label: string; views: number; uniques: number }[];
  topAds: { title: string; slot: string; impressions: number; clicks: number; ctr: number }[];
};

type PreviewResponse = {
  logoUrl: string | null;
  decorationUrl: string | null;
  authorName: string;
  authorRole: string;
  generatedAt: string;
  data: GeneralReportData;
};

function MiniTable({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) {
  if (rows.length === 0) return null;
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem", marginBottom: "1.5rem" }}>
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h} style={{ textAlign: "left", padding: "0.375rem 0.5rem", borderBottom: "2px solid #0D1B2A", backgroundColor: "#E8EEF6" }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.slice(0, 10).map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding: "0.375rem 0.5rem", borderBottom: "1px solid #E2E8F0" }}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function WordReportPreview({
  period,
  from,
  to,
  onClose,
}: {
  period: string;
  from?: string;
  to?: string;
  onClose: () => void;
}) {
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const params = new URLSearchParams();
  if (from || to) {
    if (from) params.set("from", from);
    if (to) params.set("to", to);
  } else {
    params.set("period", period);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/relatorios/export-preview?${params.toString()}`);
        if (!res.ok) throw new Error();
        const body = (await res.json()) as PreviewResponse;
        if (!cancelled) setPreview(body);
      } catch {
        if (!cancelled) await alertDialog("Não foi possível carregar a pré-visualização.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDownload() {
    setDownloading(true);
    try {
      const res = await fetch(`/api/admin/relatorios/export-word?${params.toString()}`);
      if (!res.ok) {
        await alertDialog("Não foi possível gerar o documento.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "relatorio.docx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      await alertDialog("Não foi possível gerar o documento. Tente novamente.");
    } finally {
      setDownloading(false);
    }
  }

  const generatedAtLabel = preview
    ? new Date(preview.generatedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })
    : "";

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, backgroundColor: "rgba(13,27,42,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", zIndex: 400 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: "var(--admin-surface-alt)", borderRadius: "1rem", maxWidth: "780px", width: "100%", maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden" }}
      >
        <div style={{ padding: "1.25rem 1.5rem 1rem", borderBottom: "1px solid var(--admin-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ margin: 0, fontSize: "1.0625rem", fontWeight: 800, color: "var(--admin-text)" }}>Pré-visualização do relatório</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--admin-faint)" }}>
            <X size={20} />
          </button>
        </div>

        <div className="admin-scroll" style={{ padding: "1.5rem", overflowY: "auto", flex: 1, backgroundColor: "var(--admin-surface-alt)" }}>
          {loading || !preview ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "3rem 0" }}>
              <Loader2 size={28} className="admin-spin" color="var(--admin-faint)" />
            </div>
          ) : (
            <div style={{ position: "relative", backgroundColor: "white", color: "#0D1B2A", borderRadius: "0.375rem", padding: "2.5rem 2.5rem", boxShadow: "0 2px 12px rgba(0,0,0,0.12)", maxWidth: "650px", margin: "0 auto", minWidth: 0 }}>
              {preview.decorationUrl && (
                // Small, in the top corner, like a page-number mark — appears
                // on every real page of the .docx, shown once here since this
                // preview doesn't paginate.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview.decorationUrl} alt="" style={{ position: "absolute", top: "0.75rem", right: "1rem", width: 40, height: "auto" }} />
              )}
              {preview.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview.logoUrl} alt="Grupo Festina" style={{ display: "block", margin: "0 auto 1rem", maxHeight: 48 }} />
              )}
              <h1 style={{ textAlign: "center", fontSize: "1.375rem", fontWeight: 800, margin: "0 0 2rem" }}>Relatório Grupo Festina</h1>

              <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, marginBottom: "0.75rem" }}>Resumo geral</h2>
              <MiniTable
                headers={["Métrica", "Valor"]}
                rows={[
                  ["Visualizações de página", preview.data.totalViews],
                  ["Visitantes únicos", preview.data.uniqueVisitors],
                  ["Cliques em anúncios", preview.data.totalClicks],
                  ["CTR de anúncios (%)", preview.data.ctr],
                  ["Leitura média da página (%)", preview.data.avgScrollDepth ?? "—"],
                ]}
              />

              {preview.data.dailyViews.length >= 2 && (
                <>
                  <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, marginBottom: "0.75rem" }}>Visualizações ao longo do tempo</h2>
                  <div style={{ marginBottom: "1.5rem" }}>
                    <ViewsTrendChart data={preview.data.dailyViews.map((d) => ({ ...d, visitors: 0 }))} />
                  </div>
                </>
              )}

              {preview.data.topPages.length > 0 && (
                <>
                  <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, marginBottom: "0.75rem" }}>Páginas mais acessadas</h2>
                  <MiniTable headers={["Página", "Visualizações", "Únicos"]} rows={preview.data.topPages.map((p) => [p.label, p.views, p.uniques])} />
                </>
              )}

              {preview.data.topSources.length > 0 && (
                <>
                  <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, marginBottom: "0.75rem" }}>Origem do tráfego</h2>
                  <MiniTable headers={["Origem", "Visualizações", "Únicos"]} rows={preview.data.topSources.map((s) => [s.label, s.views, s.uniques])} />
                </>
              )}

              {preview.data.topAds.length > 0 && (
                <>
                  <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, marginBottom: "0.75rem" }}>Desempenho dos anúncios</h2>
                  <MiniTable headers={["Anúncio", "Impressões", "Cliques", "CTR (%)"]} rows={preview.data.topAds.map((a) => [a.title, a.impressions, a.clicks, a.ctr])} />
                </>
              )}

              <p style={{ fontSize: "0.75rem", color: "#94A3B8", marginTop: "1.5rem" }}>
                O documento .docx também inclui localização dos visitantes, quando houver dados.
              </p>

              <div style={{ textAlign: "right", marginTop: "2rem", paddingTop: "0.75rem", borderTop: "1px solid #CBD5E1", overflowWrap: "anywhere" }}>
                <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#0F172A" }}>{preview.authorName}</div>
                <div style={{ fontSize: "0.8125rem", color: "#64748B" }}>{preview.authorRole}</div>
                <div style={{ fontSize: "0.75rem", color: "#94A3B8", fontStyle: "italic" }}>{generatedAtLabel}</div>
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid var(--admin-border)", display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
          <button
            type="button"
            onClick={onClose}
            disabled={downloading}
            style={{ backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", border: "1px solid var(--admin-border-strong)", borderRadius: "0.5rem", padding: "0.5rem 1.125rem", fontSize: "0.8125rem", fontWeight: 700, cursor: downloading ? "default" : "pointer" }}
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading || loading}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", border: "none", borderRadius: "0.5rem", padding: "0.5rem 1.125rem", fontSize: "0.8125rem", fontWeight: 700, cursor: downloading || loading ? "default" : "pointer", opacity: downloading || loading ? 0.7 : 1 }}
          >
            {downloading ? <Loader2 size={15} className="admin-spin" /> : <Download size={15} />}
            {downloading ? "Gerando..." : "Baixar documento (.docx)"}
          </button>
        </div>
      </div>
    </div>
  );
}
