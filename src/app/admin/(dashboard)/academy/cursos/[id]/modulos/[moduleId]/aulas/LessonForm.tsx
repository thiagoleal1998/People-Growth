"use client";

import { FormShell, Field, Input, Textarea, Select, SubmitButton, FormSection, FieldGrid } from "@/components/admin/ui";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { FileText, Video, Globe, ListChecks, Settings, ClipboardList } from "lucide-react";
import { upsertAcademyLesson } from "./actions";
import { QuizQuestionsEditor, questionToBlockInitial, type QuizBlockInitial } from "./QuizQuestionsEditor";
import type { AcademyLesson, AcademyQuizQuestion } from "@/types/database.types";

export function LessonForm({
  courseId,
  moduleId,
  item,
  quizQuestions = [],
}: {
  courseId: string;
  moduleId: string;
  item?: AcademyLesson;
  quizQuestions?: AcademyQuizQuestion[];
}) {
  const action = upsertAcademyLesson.bind(null, courseId, moduleId, item?.id ?? null);
  const initialBlocks: QuizBlockInitial[] = quizQuestions.map((q, i) => questionToBlockInitial(q, i));
  const materialsText = (item?.materials ?? []).map((m) => [m.label_pt, m.label_en ?? "", m.url].filter(Boolean).join(" | ")).join("\n");

  return (
    <FormShell title={item ? "Editar aula" : "Nova aula"} backHref={`/admin/academy/cursos/${courseId}/modulos/${moduleId}/aulas`} maxWidth="1100px">
      <form action={action}>
        <FormSection icon={<FileText size={16} />} title="Conteúdo (PT)">
          <Field label="Título (PT)">
            <Input name="title_pt" defaultValue={item?.title_pt} required />
          </Field>
          <Field label="Conteúdo da aula (PT)" full>
            <MarkdownEditor name="content_pt" defaultValue={item?.content_pt ?? ""} />
          </Field>
          <Field label="Transcrição da videoaula (PT)" hint="Usada como legenda/leitura quando ainda não há vídeo ou para acessibilidade" full>
            <Textarea name="transcript_pt" rows={6} defaultValue={item?.transcript_pt ?? ""} />
          </Field>
        </FormSection>

        <FormSection icon={<Globe size={16} />} title="Conteúdo (EN)" hint="Opcional — se vazio, o site mostra o texto em PT">
          <Field label="Título (EN)">
            <Input name="title_en" defaultValue={item?.title_en ?? ""} />
          </Field>
          <Field label="Conteúdo da aula (EN)" full>
            <MarkdownEditor name="content_en" defaultValue={item?.content_en ?? ""} />
          </Field>
          <Field label="Transcrição da videoaula (EN)" full>
            <Textarea name="transcript_en" rows={6} defaultValue={item?.transcript_en ?? ""} />
          </Field>
        </FormSection>

        <FormSection icon={<Video size={16} />} title="Vídeo" hint="Deixe em branco até o arquivo real estar pronto — a aula funciona só com o texto acima">
          <FieldGrid>
            <Field label="URL do vídeo" hint="Arquivo MP4 direto ou link do YouTube">
              <Input name="video_url" defaultValue={item?.video_url ?? ""} />
            </Field>
            <Field label="URL do poster (capa do player)">
              <Input name="video_poster_url" defaultValue={item?.video_poster_url ?? ""} />
            </Field>
            <Field label="URL da legenda (.vtt)">
              <Input name="video_vtt_url" defaultValue={item?.video_vtt_url ?? ""} />
            </Field>
            <Field label="Duração (segundos)">
              <Input name="video_duration_seconds" type="number" defaultValue={item?.video_duration_seconds ?? ""} />
            </Field>
          </FieldGrid>
        </FormSection>

        <FormSection icon={<ListChecks size={16} />} title="Materiais para download">
          <Field label="Um material por linha" hint='Formato: "Nome PT | URL" ou "Nome PT | Nome EN | URL"' full>
            <Textarea name="materials" rows={3} defaultValue={materialsText} placeholder={"Slides do módulo 1 | https://...\nWorksheet | Worksheet (EN) | https://..."} />
          </Field>
        </FormSection>

        <FormSection icon={<ClipboardList size={16} />} title="Roteiro de produção" hint="Interno — nunca aparece na página pública, serve de referência pra gravar a videoaula">
          <Field label="Roteiro / storyboard" full>
            <Textarea name="production_notes" rows={8} defaultValue={item?.production_notes ?? ""} />
          </Field>
        </FormSection>

        <FormSection icon={<ListChecks size={16} />} title="Quiz desta aula" hint="Opcional — se não adicionar nenhuma pergunta, a aula não mostra quiz">
          <QuizQuestionsEditor initialBlocks={initialBlocks} />
        </FormSection>

        <FormSection icon={<Settings size={16} />} title="Metadados" last>
          <FieldGrid>
            <Field label="Slug" hint="Deixe em branco para gerar automaticamente">
              <Input name="slug" defaultValue={item?.slug ?? ""} />
            </Field>
            <Field label="Ordem">
              <Input name="order" type="number" defaultValue={item?.order ?? 0} />
            </Field>
            <Field label="Status">
              <Select name="status" defaultValue={item?.status ?? "draft"}>
                <option value="draft">Rascunho (só admin vê)</option>
                <option value="published">Publicada (pública)</option>
              </Select>
            </Field>
          </FieldGrid>
        </FormSection>

        <div style={{ marginTop: "1.5rem" }}>
          <SubmitButton>{item ? "Salvar alterações" : "Criar aula"}</SubmitButton>
        </div>
      </form>
    </FormShell>
  );
}
