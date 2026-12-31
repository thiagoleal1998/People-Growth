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

  // Proporção de uma página A4 (210x297mm) — sem isso o iframe fica mais
  // largo que a página e o visualizador nativo do navegador preenche a
  // sobra com barras cinzas/pretas nas laterais.
  const frameStyle = { width: "100%", aspectRatio: "1 / 1.4142", borderRadius: "0.75rem", border: "1px solid var(--site-border)" } as const;

  if (!mounted) {
    return <div style={{ ...frameStyle, backgroundColor: "var(--site-surface-alt)" }} />;
  }

  return (
    <PDFViewer key="festina-tools-pdf-preview" showToolbar={false} style={frameStyle}>
      {document as ReactElement<DocumentProps>}
    </PDFViewer>
  );
}
