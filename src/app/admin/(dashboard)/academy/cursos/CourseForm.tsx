"use client";

import { useState } from "react";
import { FormShell, Field, Input, Textarea, Select, SubmitButton, FieldGrid, FormSection } from "@/components/admin/ui";
import { BookOpen, Globe, Settings, Award, Sparkles } from "lucide-react";
import { AI_USAGE_OPTIONS, aiDisclosureText } from "@/lib/ai-disclosure";
import { upsertAcademyCourse } from "./actions";
import type { AcademyCourse, Columnist } from "@/types/database.types";

export function CourseForm({ item, columnists }: { item?: AcademyCourse; columnists: Pick<Columnist, "id" | "name">[] }) {
  const action = upsertAcademyCourse.bind(null, item?.id ?? null);
  const [aiUsed, setAiUsed] = useState((item?.ai_usage ?? []).length > 0);
  const [aiUsage, setAiUsage] = useState<string[]>(item?.ai_usage ?? []);
  function toggleAiUsage(value: string) {
    setAiUsage((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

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

        <FormSection icon={<Award size={16} />} title="Certificado" hint="Usado pra montar o certificado de conclusão (/admin/academy/certificados define o texto/modelo) — sem instrutor selecionado, o certificado sai só com a assinatura do CCAO e do aluno.">
          <FieldGrid>
            <Field label="Instrutor (assinatura no certificado)">
              <Select name="instructor_columnist_id" defaultValue={item?.instructor_columnist_id ?? ""}>
                <option value="">— Nenhum (só CCAO + aluno) —</option>
                {columnists.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Nota mínima do quiz para certificado (%)" hint="Além de concluir 100% das aulas, aplica-se a todas as aulas do curso que têm questionário.">
              <Input name="certificate_min_quiz_score" type="number" min={0} max={100} defaultValue={item?.certificate_min_quiz_score ?? 70} />
            </Field>
          </FieldGrid>
        </FormSection>

        <FormSection icon={<Sparkles size={16} />} title="Uso de inteligência artificial" hint="Mesma declaração exibida nos artigos — aparece de forma discreta na página pública do curso.">
          <div style={{ display: "flex", gap: "1.25rem", marginBottom: "1rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.375rem", cursor: "pointer" }}>
              <input type="radio" name="ai_used" value="no" checked={!aiUsed} onChange={() => setAiUsed(false)} />
              Não
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "0.375rem", cursor: "pointer" }}>
              <input type="radio" name="ai_used" value="yes" checked={aiUsed} onChange={() => setAiUsed(true)} />
              Sim
            </label>
          </div>
          {aiUsed && (
            <div>
              <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--admin-text-secondary)", marginBottom: "0.5rem" }}>
                Como a inteligência artificial foi utilizada na produção do curso?
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "0.5rem 1rem", marginBottom: "1rem" }}>
                {AI_USAGE_OPTIONS.map((option) => (
                  <label key={option.value} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)", cursor: "pointer" }}>
                    <input type="checkbox" name="ai_usage" value={option.value} checked={aiUsage.includes(option.value)} onChange={() => toggleAiUsage(option.value)} />
                    {option.label}
                  </label>
                ))}
              </div>
              <div style={{ padding: "0.875rem 1rem", borderRadius: "0.625rem", backgroundColor: "rgba(49, 94, 156,0.05)", border: "1px solid rgba(49, 94, 156,0.15)" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--admin-faint)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.375rem" }}>
                  Declaração que aparecerá no curso
                </div>
                <div style={{ fontSize: "0.875rem", fontStyle: "italic", color: "var(--admin-text-secondary)", lineHeight: 1.6 }}>
                  {aiDisclosureText(aiUsage, "pt", "course") ?? "Escolha pelo menos uma forma de uso."}
                </div>
              </div>
            </div>
          )}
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
