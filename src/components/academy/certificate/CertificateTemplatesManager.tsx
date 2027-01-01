"use client";

// Mantém qual modelo está com a pré-visualização aberta (no máximo um por
// vez, ver comentário em CertificateTemplateForm.tsx) — um client
// component simples só pra isso, já que a página em si é Server Component.
import { useState } from "react";
import { CertificateTemplateForm } from "./CertificateTemplateForm";
import type { AcademyCertificateTemplate } from "@/types/database.types";

export function CertificateTemplatesManager({
  items,
  ccaoName,
  ccaoSignatureUrl,
}: {
  items: { template: AcademyCertificateTemplate; kindLabel: string; action: (formData: FormData) => void }[];
  ccaoName: string | null;
  ccaoSignatureUrl: string | null;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {items.map(({ template, kindLabel, action }) => (
        <CertificateTemplateForm
          key={template.id}
          template={template}
          kindLabel={kindLabel}
          action={action}
          ccaoName={ccaoName}
          ccaoSignatureUrl={ccaoSignatureUrl}
          isPreviewActive={activeId === template.id}
          onTogglePreview={() => setActiveId((cur) => (cur === template.id ? null : template.id))}
        />
      ))}
    </div>
  );
}
