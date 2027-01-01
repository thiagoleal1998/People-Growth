"use client";

// Editor de perguntas de quiz dentro do form da aula (um único <form
// action={...}>, sem fetch próprio) — cada pergunta vira um bloco de
// inputs nomeados com o sufixo "_<id>"; o id não é reaproveitado ao
// remover uma pergunta (evita ter que renumerar o resto), e a lista de
// ids sobreviventes vai num input oculto "quiz_block_ids" que a action
// usa pra saber quais blocos ler. Ver ".../aulas/actions.ts".
import { useId, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Field, Input, Textarea, Select } from "@/components/admin/ui";
import type { AcademyQuizQuestion } from "@/types/database.types";

export type QuizBlockInitial = {
  blockId: number;
  question_pt: string;
  question_en: string;
  option_a_pt: string;
  option_a_en: string;
  option_b_pt: string;
  option_b_en: string;
  option_c_pt: string;
  option_c_en: string;
  option_d_pt: string;
  option_d_en: string;
  correct: string;
  explanation_pt: string;
  explanation_en: string;
};

export function questionToBlockInitial(q: AcademyQuizQuestion, blockId: number): QuizBlockInitial {
  const byId = new Map(q.options.map((o) => [o.id, o]));
  return {
    blockId,
    question_pt: q.question_pt,
    question_en: q.question_en ?? "",
    option_a_pt: byId.get("a")?.text_pt ?? "",
    option_a_en: byId.get("a")?.text_en ?? "",
    option_b_pt: byId.get("b")?.text_pt ?? "",
    option_b_en: byId.get("b")?.text_en ?? "",
    option_c_pt: byId.get("c")?.text_pt ?? "",
    option_c_en: byId.get("c")?.text_en ?? "",
    option_d_pt: byId.get("d")?.text_pt ?? "",
    option_d_en: byId.get("d")?.text_en ?? "",
    correct: q.correct_option_id,
    explanation_pt: q.explanation_pt ?? "",
    explanation_en: q.explanation_en ?? "",
  };
}

function QuestionBlock({ data, onRemove }: { data: QuizBlockInitial; onRemove: () => void }) {
  const suffix = `_${data.blockId}`;
  return (
    <div style={{ border: "1px solid var(--admin-border)", borderRadius: "0.75rem", padding: "1.25rem", marginBottom: "1rem", position: "relative" }}>
      <button
        type="button"
        onClick={onRemove}
        style={{ position: "absolute", top: "0.75rem", right: "0.75rem", color: "#C0392B", background: "none", border: "none", cursor: "pointer" }}
        title="Remover pergunta"
      >
        <Trash2 size={16} />
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <Field label="Pergunta (PT)">
          <Input name={`quiz_question_pt${suffix}`} defaultValue={data.question_pt} required />
        </Field>
        <Field label="Pergunta (EN)">
          <Input name={`quiz_question_en${suffix}`} defaultValue={data.question_en} />
        </Field>
      </div>
      {(["a", "b", "c", "d"] as const).map((letter) => (
        <div key={letter} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <Field label={`Alternativa ${letter.toUpperCase()} (PT)`}>
            <Input name={`quiz_option_${letter}_pt${suffix}`} defaultValue={data[`option_${letter}_pt`]} required={letter === "a" || letter === "b"} />
          </Field>
          <Field label={`Alternativa ${letter.toUpperCase()} (EN)`}>
            <Input name={`quiz_option_${letter}_en${suffix}`} defaultValue={data[`option_${letter}_en`]} />
          </Field>
        </div>
      ))}
      <Field label="Resposta correta">
        <Select name={`quiz_correct${suffix}`} defaultValue={data.correct}>
          <option value="a">Alternativa A</option>
          <option value="b">Alternativa B</option>
          <option value="c">Alternativa C</option>
          <option value="d">Alternativa D</option>
        </Select>
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <Field label="Explicação (PT)" hint="Mostrada ao aluno depois de responder">
          <Textarea name={`quiz_explanation_pt${suffix}`} rows={2} defaultValue={data.explanation_pt} />
        </Field>
        <Field label="Explicação (EN)">
          <Textarea name={`quiz_explanation_en${suffix}`} rows={2} defaultValue={data.explanation_en} />
        </Field>
      </div>
    </div>
  );
}

export function QuizQuestionsEditor({ initialBlocks }: { initialBlocks: QuizBlockInitial[] }) {
  const nextId = useRef(Math.max(0, ...initialBlocks.map((b) => b.blockId)) + 1);
  const [blocks, setBlocks] = useState<QuizBlockInitial[]>(initialBlocks);
  const addId = useId();

  function addBlock() {
    const blockId = nextId.current++;
    setBlocks((b) => [
      ...b,
      {
        blockId,
        question_pt: "",
        question_en: "",
        option_a_pt: "",
        option_a_en: "",
        option_b_pt: "",
        option_b_en: "",
        option_c_pt: "",
        option_c_en: "",
        option_d_pt: "",
        option_d_en: "",
        correct: "a",
        explanation_pt: "",
        explanation_en: "",
      },
    ]);
  }

  function removeBlock(blockId: number) {
    setBlocks((b) => b.filter((x) => x.blockId !== blockId));
  }

  return (
    <div>
      <input type="hidden" name="quiz_block_ids" value={blocks.map((b) => b.blockId).join(",")} />
      {blocks.map((b) => (
        <QuestionBlock key={b.blockId} data={b} onRemove={() => removeBlock(b.blockId)} />
      ))}
      <button
        type="button"
        id={addId}
        onClick={addBlock}
        style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", border: "1px dashed var(--admin-border-strong)", backgroundColor: "transparent", color: "var(--admin-text)", padding: "0.625rem 1rem", borderRadius: "0.5rem", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer" }}
      >
        <Plus size={15} /> Adicionar pergunta
      </button>
    </div>
  );
}
