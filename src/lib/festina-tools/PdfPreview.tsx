"use client";

// Pré-visualização ao vivo do PDF, usada pelas 3 ferramentas — mesmo
// motivo/guard do ExportPdfButton: PDFViewer usa APIs só de navegador,
// então a primeira renderização (SSR/hidratação) quebra sem esse guard.
import { useEffect, useState, type ReactElement } from "react";
import { PDFViewer, type DocumentProps } from "@react-pdf/renderer";

export function PdfPreview({ document }: { document: ReactElement }) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- guard client-only, mesmo motivo do ExportPdfButton
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        style={{
          width: "100%",
          height: "32rem",
          borderRadius: "0.75rem",
          border: "1px solid var(--site-border)",
          backgroundColor: "var(--site-surface-alt)",
        }}
      />
    );
  }

  return (
    <PDFViewer key="festina-tools-pdf-preview" style={{ width: "100%", height: "32rem", borderRadius: "0.75rem", border: "1px solid var(--site-border)" }}>
      {document as ReactElement<DocumentProps>}
    </PDFViewer>
  );
}
