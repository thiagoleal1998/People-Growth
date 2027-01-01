import { createClient } from "@/lib/supabase/server";
import { PageHeader, SectionCard, Field, Input, Textarea, FieldGrid, SubmitButton } from "@/components/admin/ui";
import { updateCertificateTemplate } from "./actions";
import type { AcademyCertificateTemplate } from "@/types/database.types";

const KIND_LABEL: Record<AcademyCertificateTemplate["kind"], string> = {
  free: "Modelo — cursos gratuitos (Festina Academy)",
  paid: "Modelo — cursos pagos (preparado, ainda sem curso pago com conclusão)",
};

function TemplateForm({ template }: { template: AcademyCertificateTemplate }) {
  const action = updateCertificateTemplate.bind(null, template.id);
  return (
    <SectionCard title={KIND_LABEL[template.kind]} subtitle='Placeholders aceitos no título/texto: {{student_name}}, {{course_title}}, {{hours}} e {{date}}.' wide>
      <form action={action} style={{ display: "grid", gap: "1rem" }}>
        <FieldGrid>
          <Field label="Título (PT)">
            <Input name="title_pt" defaultValue={template.title_pt} required />
          </Field>
          <Field label="Título (EN)">
            <Input name="title_en" defaultValue={template.title_en ?? ""} />
          </Field>
        </FieldGrid>
        <Field label="Texto (PT)" full>
          <Textarea name="body_pt" rows={3} defaultValue={template.body_pt} required />
        </Field>
        <Field label="Texto (EN)" full>
          <Textarea name="body_en" rows={3} defaultValue={template.body_en ?? ""} />
        </Field>
        <FieldGrid>
          <Field label="Legenda da assinatura do CCAO (PT)" hint='Ex: "CCAO, Festina Academy" — aparece embaixo do nome dele quando assina.'>
            <Input name="ccao_label_pt" defaultValue={template.ccao_label_pt ?? ""} />
          </Field>
          <Field label="Legenda da assinatura do CCAO (EN)">
            <Input name="ccao_label_en" defaultValue={template.ccao_label_en ?? ""} />
          </Field>
          <Field label="Cor de destaque (borda do certificado)">
            <Input name="accent_color" type="color" defaultValue={template.accent_color} style={{ height: "2.5rem", padding: "0.25rem" }} />
          </Field>
        </FieldGrid>
        <div>
          <SubmitButton>Salvar modelo</SubmitButton>
        </div>
      </form>
    </SectionCard>
  );
}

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
          <TemplateForm key={t.id} template={t} />
        ))}
      </div>
    </div>
  );
}
