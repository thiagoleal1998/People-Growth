"use client";

// Botão de exportação compartilhado pelas ferramentas do Festina AI Lab
// que geram PDF (Diagnóstico, Calculadora de ROI) — mesmo componente de
// src/lib/festina-tools/ExportPdfButton.tsx, mas disparando o evento
// genérico de uso do AI Lab (src/lib/ai-lab/track.ts) em vez do evento
// específico do outro produto.
import { useEffect, useState, type ReactElement } from "react";
import { PDFDownloadLink, type DocumentProps } from "@react-pdf/renderer";
import { Download, Loader2 } from "lucide-react";
import { trackAiLabEvent } from "./track";

export function ExportPdfButton({
  document,
  fileName,
  toolSlug,
  locale,
  label,
}: {
  document: ReactElement;
  fileName: string;
  toolSlug: string;
  locale: string;
  label: string;
}) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- guard proposital de montagem client-only, mesmo motivo do equivalente em festina-tools
  useEffect(() => setMounted(true), []);

  const buttonStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    backgroundColor: "#315E9C",
    color: "white",
    padding: "0.875rem 1.5rem",
    borderRadius: "0.75rem",
    fontWeight: 700,
    fontSize: "0.9375rem",
    border: "none",
    textDecoration: "none",
    cursor: "pointer",
  } as const;

  if (!mounted) {
    return (
      <button type="button" disabled style={{ ...buttonStyle, opacity: 0.7, cursor: "not-allowed" }}>
        <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
        Preparando...
      </button>
    );
  }

  return (
    <PDFDownloadLink document={document as ReactElement<DocumentProps>} fileName={fileName} onClick={() => trackAiLabEvent(toolSlug, "exported", locale)} style={buttonStyle}>
      {({ loading }) => (
        <>
          {loading ? <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> : <Download size={18} />}
          {loading ? "Gerando PDF..." : label}
        </>
      )}
    </PDFDownloadLink>
  );
}
