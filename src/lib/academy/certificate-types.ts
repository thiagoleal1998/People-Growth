// Tipos puros (sem import de módulo server-only) compartilhados entre
// src/lib/academy/certificate.ts (monta os dados, roda só no servidor) e
// CertificatePdf.tsx (renderiza o PDF, roda no cliente) — um client
// component não pode importar certificate.ts diretamente porque ele puxa
// createAdminClient() (server-only).
export type CertificateSigner = { role: "instructor" | "ccao" | "student"; name: string; roleLabel: string; signatureUrl: string | null };

export type CertificateData = {
  studentName: string;
  courseTitle: string;
  hoursLabel: string | null;
  issuedAtLabel: string;
  title: string;
  body: string;
  accentColor: string;
  signers: CertificateSigner[];
};

export type CertificateResult = { eligible: true; certificate: CertificateData } | { eligible: false; reason: "not_enrolled" | "lessons_incomplete" | "quiz_score_low" };
