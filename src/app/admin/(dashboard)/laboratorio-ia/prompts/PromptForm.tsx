"use client";

import { FormShell, Field, Input, Textarea, Select, SubmitButton } from "@/components/admin/ui";
import { upsertAiLabPrompt } from "./actions";
import { PROMPT_CATEGORIES } from "@/lib/ai-lab/prompt-studio/types";
import type { AiLabPrompt } from "@/types/database.types";

const CATEGORY_LABELS: Record<string, string> = {
  marketing: "Marketing",
  sales: "Vendas",
  hr: "RH",
  finance: "Financeiro",
  softwareDev: "Desenvolvimento de software",
  design: "Design",
  support: "Suporte",
  education: "Educação",
  productivity: "Produtividade",
  entrepreneurship: "Empreendedorismo",
};

export function PromptForm({ item }: { item?: AiLabPrompt }) {
  const action = upsertAiLabPrompt.bind(null, item?.id ?? null);

  return (
    <FormShell title={item ? "Editar prompt" : "Novo prompt"} backHref="/admin/laboratorio-ia/prompts">
      <form action={action}>
        <Field label="Categoria">
          <Select name="category" defaultValue={item?.category ?? ""} required>
            <option value="">Selecione...</option>
            {PROMPT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </Select>
        </Field>
        <Field label="Título (PT)">
          <Input name="title_pt" defaultValue={item?.title_pt} required />
        </Field>
        <Field label="Título (EN)">
          <Input name="title_en" defaultValue={item?.title_en ?? ""} />
        </Field>
        <Field label="Slug" hint="Deixe em branco para gerar automaticamente">
          <Input name="slug" defaultValue={item?.slug ?? ""} />
        </Field>
        <Field label="Prompt (PT)" hint="O texto do prompt em si, pronto para copiar.">
          <Textarea name="body_pt" rows={6} defaultValue={item?.body_pt ?? ""} required />
        </Field>
        <Field label="Prompt (EN)">
          <Textarea name="body_en" rows={6} defaultValue={item?.body_en ?? ""} />
        </Field>
        <Field label="Caso de uso (PT)" hint="Breve explicação de quando/como usar este prompt.">
          <Textarea name="use_case_pt" rows={2} defaultValue={item?.use_case_pt ?? ""} />
        </Field>
        <Field label="Caso de uso (EN)">
          <Textarea name="use_case_en" rows={2} defaultValue={item?.use_case_en ?? ""} />
        </Field>
        <Field label="Tags" hint="Separadas por vírgula.">
          <Input name="tags" defaultValue={item?.tags?.join(", ") ?? ""} placeholder="Ex: copywriting, e-mail, vendas" />
        </Field>
        <Field label="Ferramenta de IA compatível" hint="Opcional — ex: ChatGPT, Claude, Gemini.">
          <Input name="compatible_tool" defaultValue={item?.compatible_tool ?? ""} />
        </Field>
        <Field label="Ordem">
          <Input name="order" type="number" defaultValue={item?.order ?? 0} />
        </Field>
        <Field label="Status">
          <Select name="status" defaultValue={item?.status ?? "draft"}>
            <option value="draft">Rascunho</option>
            <option value="active">Ativo</option>
          </Select>
        </Field>
        <SubmitButton>{item ? "Salvar alterações" : "Criar prompt"}</SubmitButton>
      </form>
    </FormShell>
  );
}
