"use client";

// Botão de exportação compartilhado pelas 3 ferramentas. `PDFDownloadLink`
// usa `document`/`window` internamente, então precisa do guard de
// montagem abaixo — sem ele, a primeira renderização (SSR/hidratação)
// quebra. Dispara o evento anônimo de conclusão no clique, antes do
// download em si (ver src/lib/festina-tools/track.ts).
import { useEffect, useState, type ReactElement } from "react";
import { PDFDownloadLink, type DocumentProps } from "@react-pdf/renderer";
import { Download, Loader2 } from "lucide-react";
import { trackFestinaToolsPdf } from "./track";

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
  // eslint-disable-next-line react-hooks/set-state-in-effect -- guard proposital de montagem client-only, ver comentário no topo do arquivo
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
    <PDFDownloadLink document={document as ReactElement<DocumentProps>} fileName={fileName} onClick={() => trackFestinaToolsPdf(toolSlug, locale)} style={buttonStyle}>
      {({ loading }) => (
        <>
          {loading ? <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> : <Download size={18} />}
          {loading ? "Gerando PDF..." : label}
        </>
      )}
    </PDFDownloadLink>
  );
}
