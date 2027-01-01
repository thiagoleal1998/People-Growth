import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { CertificateTemplateForm } from "@/components/academy/certificate/CertificateTemplateForm";
import { updateCertificateTemplate } from "./actions";
import type { AcademyCertificateTemplate } from "@/types/database.types";

const KIND_LABEL: Record<AcademyCertificateTemplate["kind"], string> = {
  free: "Modelo — cursos gratuitos (Festina Academy)",
  paid: "Modelo — cursos pagos (preparado, ainda sem curso pago com conclusão)",
};

export default async function AcademyCertificateTemplatesPage() {
  const supabase = await createClient();
  const { data } = await (supabase as any).from("academy_certificate_templates").select("*").order("kind");
  const templates = (data ?? []) as AcademyCertificateTemplate[];

  return (
    <div>
      <PageHeader
        title="Certificados da Festina Academy"
        subtitle='Quem assina é decidido por curso (aba "Certificado" no formulário do curso) e pelo cargo de CCAO cadastrado em Colunistas — aqui só o texto/visual do certificado em si.'
      />
      <div style={{ display: "grid", gap: "1.25rem" }}>
        {templates.map((t) => (
          <CertificateTemplateForm key={t.id} template={t} kindLabel={KIND_LABEL[t.kind]} action={updateCertificateTemplate.bind(null, t.id)} />
        ))}
      </div>
    </div>
  );
}
