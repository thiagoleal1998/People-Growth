"use client";

import { FormShell, Field, Input, Textarea, Select, SubmitButton, FieldGrid, FormSection } from "@/components/admin/ui";
import { BookOpen, Globe, Settings } from "lucide-react";
import { upsertAcademyCourse } from "./actions";
import type { AcademyCourse } from "@/types/database.types";

export function CourseForm({ item }: { item?: AcademyCourse }) {
  const action = upsertAcademyCourse.bind(null, item?.id ?? null);

  return (
    <FormShell title={item ? "Editar curso" : "Novo curso"} backHref="/admin/academy/cursos" maxWidth="820px">
      <form action={action}>
        <FormSection icon={<BookOpen size={16} />} title="Conteúdo (PT)">
          <FieldGrid>
            <Field label="Título (PT)">
              <Input name="title_pt" defaultValue={item?.title_pt} required />
            </Field>
            <Field label="Subtítulo (PT)">
              <Input name="subtitle_pt" defaultValue={item?.subtitle_pt ?? ""} />
            </Field>
          </FieldGrid>
          <Field label="Descrição (PT)" full>
            <Textarea name="description_pt" rows={3} defaultValue={item?.description_pt ?? ""} />
          </Field>
          <Field label="O que você vai aprender (PT)" full>
            <Textarea name="objectives_pt" rows={3} defaultValue={item?.objectives_pt ?? ""} />
          </Field>
          <FieldGrid>
            <Field label="Para quem é (PT)">
              <Textarea name="audience_pt" rows={2} defaultValue={item?.audience_pt ?? ""} />
            </Field>
            <Field label="Pré-requisitos (PT)">
              <Textarea name="prerequisites_pt" rows={2} defaultValue={item?.prerequisites_pt ?? ""} />
            </Field>
          </FieldGrid>
          <Field label="Autoria (PT)">
            <Input name="author_pt" defaultValue={item?.author_pt ?? ""} />
          </Field>
        </FormSection>

        <FormSection icon={<Globe size={16} />} title="Conteúdo (EN)" hint="Opcional — se vazio, o site mostra o texto em PT">
          <FieldGrid>
            <Field label="Título (EN)">
              <Input name="title_en" defaultValue={item?.title_en ?? ""} />
            </Field>
            <Field label="Subtítulo (EN)">
              <Input name="subtitle_en" defaultValue={item?.subtitle_en ?? ""} />
            </Field>
          </FieldGrid>
          <Field label="Descrição (EN)" full>
            <Textarea name="description_en" rows={3} defaultValue={item?.description_en ?? ""} />
          </Field>
          <Field label="O que você vai aprender (EN)" full>
            <Textarea name="objectives_en" rows={3} defaultValue={item?.objectives_en ?? ""} />
          </Field>
          <FieldGrid>
            <Field label="Para quem é (EN)">
              <Textarea name="audience_en" rows={2} defaultValue={item?.audience_en ?? ""} />
            </Field>
            <Field label="Pré-requisitos (EN)">
              <Textarea name="prerequisites_en" rows={2} defaultValue={item?.prerequisites_en ?? ""} />
            </Field>
          </FieldGrid>
          <Field label="Autoria (EN)">
            <Input name="author_en" defaultValue={item?.author_en ?? ""} />
          </Field>
        </FormSection>

        <FormSection icon={<Settings size={16} />} title="Metadados" last>
          <FieldGrid>
            <Field label="Slug" hint="Deixe em branco para gerar automaticamente">
              <Input name="slug" defaultValue={item?.slug ?? ""} />
            </Field>
            <Field label="Categoria">
              <Input name="category" defaultValue={item?.category ?? ""} placeholder="Ex: Inteligência artificial, Marketing" required />
            </Field>
            <Field label="Nível">
              <Select name="level" defaultValue={item?.level ?? "beginner"}>
                <option value="beginner">Iniciante</option>
                <option value="intermediate">Intermediário</option>
                <option value="advanced">Avançado</option>
              </Select>
            </Field>
            <Field label="Carga horária estimada (h)">
              <Input name="estimated_hours" type="number" step="0.5" defaultValue={item?.estimated_hours ?? ""} />
            </Field>
            <Field label="Revisado em">
              <Input name="reviewed_at" type="date" defaultValue={item?.reviewed_at ?? ""} />
            </Field>
            <Field label="Capa (URL da imagem)">
              <Input name="cover_image" defaultValue={item?.cover_image ?? ""} />
            </Field>
            <Field label="Ordem">
              <Input name="order" type="number" defaultValue={item?.order ?? 0} />
            </Field>
            <Field label="Status">
              <Select name="status" defaultValue={item?.status ?? "draft"}>
                <option value="draft">Rascunho (só admin vê)</option>
                <option value="coming_soon">Em breve (card público, sem aulas)</option>
                <option value="active">Ativo (público)</option>
              </Select>
            </Field>
          </FieldGrid>
        </FormSection>

        <div style={{ marginTop: "1.5rem" }}>
          <SubmitButton>{item ? "Salvar alterações" : "Criar curso"}</SubmitButton>
        </div>
      </form>
    </FormShell>
  );
}
