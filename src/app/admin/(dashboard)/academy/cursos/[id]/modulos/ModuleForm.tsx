"use client";

import { FormShell, Field, Input, Textarea, SubmitButton, FieldGrid } from "@/components/admin/ui";
import { upsertAcademyModule } from "./actions";
import type { AcademyModule } from "@/types/database.types";

export function ModuleForm({ courseId, item }: { courseId: string; item?: AcademyModule }) {
  const action = upsertAcademyModule.bind(null, courseId, item?.id ?? null);

  return (
    <FormShell title={item ? "Editar módulo" : "Novo módulo"} backHref={`/admin/academy/cursos/${courseId}/modulos`} maxWidth="820px">
      <form action={action}>
        <FieldGrid>
          <Field label="Título (PT)">
            <Input name="title_pt" defaultValue={item?.title_pt} required />
          </Field>
          <Field label="Título (EN)">
            <Input name="title_en" defaultValue={item?.title_en ?? ""} />
          </Field>
          <Field label="Objetivos do módulo (PT)">
            <Textarea name="objectives_pt" rows={2} defaultValue={item?.objectives_pt ?? ""} />
          </Field>
          <Field label="Objetivos do módulo (EN)">
            <Textarea name="objectives_en" rows={2} defaultValue={item?.objectives_en ?? ""} />
          </Field>
          <Field label="Ordem">
            <Input name="order" type="number" defaultValue={item?.order ?? 0} />
          </Field>
        </FieldGrid>
        <SubmitButton>{item ? "Salvar alterações" : "Criar módulo"}</SubmitButton>
      </form>
    </FormShell>
  );
}
