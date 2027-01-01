"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Field, Input, Textarea, FieldGrid, SubmitButton, SectionCard } from "@/components/admin/ui";
import { interpolateCertificateTemplate } from "@/lib/academy/certificate-types";
import type { CertificateData } from "@/lib/academy/certificate-types";
import type { AcademyCertificateTemplate } from "@/types/database.types";

const CertificatePreviewPane = dynamic(() => import("./CertificatePreviewPane").then((m) => m.CertificatePreviewPane), {
  ssr: false,
  loading: () => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "520px", color: "var(--admin-muted)" }}>
      <Loader2 size={20} className="admin-spin" />
    </div>
  ),
});

// Dados fictícios só pra pré-visualização — o certificado de verdade usa o
// nome real do aluno, do instrutor/CCAO e do curso (ver
// src/lib/academy/certificate.ts). Sempre mostra os 3 signatários aqui,
// mesmo que na emissão real caia pra 2 quando o instrutor é o CCAO — é só
// uma prévia do texto/visual, não do caso de uso final.
const PREVIEW_VALUES = { student_name: "Maria Exemplo", course_title: "Inteligência Artificial para Negócios", hours: "6h" };

export function CertificateTemplateForm({
  template,
  kindLabel,
  action,
  ccaoName,
  ccaoSignatureUrl,
  isPreviewActive,
  onTogglePreview,
}: {
  template: AcademyCertificateTemplate;
  kindLabel: string;
  action: (formData: FormData) => void;
  ccaoName: string | null;
  ccaoSignatureUrl: string | null;
  // Controlado pelo componente pai (CertificateTemplatesManager) em vez de
  // estado local — garante no máximo uma pré-visualização montada ao
  // mesmo tempo na página. Duas instâncias de <PDFViewer> (uma por
  // modelo) simultâneas faziam a segunda renderizar como um retângulo
  // preto, em vez do PDF.
  isPreviewActive: boolean;
  onTogglePreview: () => void;
}) {
  const [titlePt, setTitlePt] = useState(template.title_pt);
  const [titleEn, setTitleEn] = useState(template.title_en ?? "");
  const [bodyPt, setBodyPt] = useState(template.body_pt);
  const [bodyEn, setBodyEn] = useState(template.body_en ?? "");
  const [accentColor, setAccentColor] = useState(template.accent_color);
  const [ccaoLabelPt, setCcaoLabelPt] = useState(template.ccao_label_pt ?? "");
  const [ccaoLabelEn, setCcaoLabelEn] = useState(template.ccao_label_en ?? "");

  const dateLabel = new Date().toLocaleDateString("pt-BR");
  const values = { ...PREVIEW_VALUES, date: dateLabel };
  const certificate: CertificateData = {
    studentName: PREVIEW_VALUES.student_name,
    courseTitle: PREVIEW_VALUES.course_title,
    hoursLabel: PREVIEW_VALUES.hours,
    issuedAtLabel: dateLabel,
    title: interpolateCertificateTemplate(titlePt || "Certificado de Conclusão", values),
    body: interpolateCertificateTemplate(bodyPt || "", values),
    accentColor: accentColor || "#315E9C",
    signers: [
      { role: "instructor", name: "Nome do Instrutor", roleLabel: "Instrutor(a) do curso", signatureUrl: null },
      { role: "ccao", name: ccaoName ?? "Nome do CCAO", roleLabel: ccaoLabelPt || "CCAO, Festina Academy", signatureUrl: ccaoSignatureUrl },
      { role: "student", name: PREVIEW_VALUES.student_name, roleLabel: "Aluno(a)", signatureUrl: null },
    ],
  };

  return (
    <SectionCard title={kindLabel} subtitle='Placeholders aceitos no título/texto: {{student_name}}, {{course_title}}, {{hours}} e {{date}}.' wide>
      <form action={action} style={{ display: "grid", gap: "1rem" }}>
        <FieldGrid>
          <Field label="Título (PT)">
            <Input name="title_pt" value={titlePt} onChange={(e) => setTitlePt(e.target.value)} required />
          </Field>
          <Field label="Título (EN)">
            <Input name="title_en" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
          </Field>
        </FieldGrid>
        <Field label="Texto (PT)" full>
          <Textarea name="body_pt" rows={3} value={bodyPt} onChange={(e) => setBodyPt(e.target.value)} required />
        </Field>
        <Field label="Texto (EN)" full>
          <Textarea name="body_en" rows={3} value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} />
        </Field>
        <FieldGrid>
          <Field label="Legenda da assinatura do CCAO (PT)" hint='Ex: "CCAO, Festina Academy" — aparece embaixo do nome dele quando assina.'>
            <Input name="ccao_label_pt" value={ccaoLabelPt} onChange={(e) => setCcaoLabelPt(e.target.value)} />
          </Field>
          <Field label="Legenda da assinatura do CCAO (EN)">
            <Input name="ccao_label_en" value={ccaoLabelEn} onChange={(e) => setCcaoLabelEn(e.target.value)} />
          </Field>
          <Field label="Cor de destaque (borda do certificado)">
            <Input name="accent_color" type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} style={{ height: "2.5rem", padding: "0.25rem" }} />
          </Field>
        </FieldGrid>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <SubmitButton>Salvar modelo</SubmitButton>
          <button
            type="button"
            onClick={onTogglePreview}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: "var(--admin-surface-alt)",
              color: "var(--admin-text)",
              padding: "0.75rem 1.5rem",
              borderRadius: "0.625rem",
              fontWeight: 700,
              fontSize: "0.9rem",
              border: "1px solid var(--admin-border-strong)",
              cursor: "pointer",
            }}
          >
            {isPreviewActive ? <EyeOff size={16} /> : <Eye size={16} />}
            {isPreviewActive ? "Ocultar pré-visualização" : "Pré-visualizar certificado"}
          </button>
        </div>
      </form>
      {isPreviewActive && (
        <div style={{ marginTop: "1.25rem", border: "1px solid var(--admin-border)", borderRadius: "0.75rem", overflow: "hidden" }}>
          <CertificatePreviewPane certificate={certificate} />
        </div>
      )}
    </SectionCard>
  );
}
