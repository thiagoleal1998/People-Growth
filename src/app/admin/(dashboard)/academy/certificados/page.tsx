import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { CertificateTemplateForm } from "@/components/academy/certificate/CertificateTemplateForm";
import { shortColumnistRole } from "@/lib/columnist-role";
import { updateCertificateTemplate } from "./actions";
import type { AcademyCertificateTemplate } from "@/types/database.types";

const KIND_LABEL: Record<AcademyCertificateTemplate["kind"], string> = {
  free: "Modelo — cursos gratuitos (Festina Academy)",
  paid: "Modelo — cursos pagos (preparado, ainda sem curso pago com conclusão)",
};

export default async function AcademyCertificateTemplatesPage() {
  const supabase = await createClient();
  const client = supabase as any;
  const { data } = await client.from("academy_certificate_templates").select("*").order("kind");
  const templates = (data ?? []) as AcademyCertificateTemplate[];

  // O CCAO assina todo certificado (ver src/lib/academy/certificate.ts) —
  // mostra o nome/assinatura reais dele na pré-visualização em vez de um
  // placeholder genérico, já que é sempre a mesma pessoa em qualquer curso.
  const { data: activeColumnists } = await client.from("columnists").select("name, signature_url, role_pt, role_en, org_chart_role").eq("status", "active");
  const ccao = (activeColumnists ?? []).find((c: { role_pt: string | null; role_en: string | null; org_chart_role: string | null }) => shortColumnistRole(c) === "CCAO") ?? null;

  return (
    <div>
      <PageHeader
        title="Certificados da Festina Academy"
        subtitle='Quem assina é decidido por curso (aba "Certificado" no formulário do curso) e pelo cargo de CCAO cadastrado em Colunistas — aqui só o texto/visual do certificado em si.'
      />
      <div style={{ display: "grid", gap: "1.25rem" }}>
        {templates.map((t) => (
          <CertificateTemplateForm
            key={t.id}
            template={t}
            kindLabel={KIND_LABEL[t.kind]}
            action={updateCertificateTemplate.bind(null, t.id)}
            ccaoName={ccao?.name ?? null}
            ccaoSignatureUrl={ccao?.signature_url ?? null}
          />
        ))}
      </div>
    </div>
  );
}
