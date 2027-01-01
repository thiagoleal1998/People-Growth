"use client";

// Separado do form (ver CertificateTemplateForm.tsx) pra ser carregado via
// next/dynamic com ssr:false — PDFViewer monta um <iframe> com a URL do
// blob do PDF, então só pode existir no navegador.
import { PDFViewer } from "@react-pdf/renderer";
import { CertificatePdf } from "./CertificatePdf";
import type { CertificateData } from "@/lib/academy/certificate-types";

export function CertificatePreviewPane({ certificate }: { certificate: CertificateData }) {
  return (
    <PDFViewer width="100%" height={520} showToolbar={false}>
      <CertificatePdf certificate={certificate} />
    </PDFViewer>
  );
}
