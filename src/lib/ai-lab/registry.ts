// Festina AI Lab — registro único das ferramentas, mesmo padrão de
// src/lib/festina-tools/registry.ts. Adicionar uma ferramenta nova é só:
// 1 entrada aqui + o componente dela em src/lib/ai-lab/<slug>/ — a
// listagem (/laboratorio-ia), o sitemap (src/app/sitemap.ts) e a página
// genérica ([slug]/page.tsx) não precisam de nenhuma outra mudança.
import type { ComponentType } from "react";
import { Wand2, Library, Gauge, Calculator } from "lucide-react";
import { PromptStudioTool } from "./prompt-studio/PromptStudioTool";
import { BibliotecaPromptsTool } from "./biblioteca-prompts/BibliotecaPromptsTool";
import { DiagnosticoMaturidadeTool } from "./diagnostico-maturidade/DiagnosticoMaturidadeTool";
import { CalculadoraRoiTool } from "./calculadora-roi/CalculadoraRoiTool";

export type AiLabToolDef = {
  slug: string; // segmento da URL (/laboratorio-ia/<slug>)
  icon: ComponentType<{ size?: number }>;
  // Chave dentro do namespace i18n "aiLab.tools.<i18nKey>" — separada do
  // slug porque o slug vira URL (precisa de hífen) e a chave i18n segue a
  // convenção camelCase do resto de messages/*.json.
  i18nKey: string;
  faqKeys: string[]; // "aiLab.tools.<i18nKey>.faq.<key>.q"/".a"
  Component: ComponentType;
};

export const AI_LAB_TOOLS: AiLabToolDef[] = [
  {
    slug: "prompt-studio",
    icon: Wand2,
    i18nKey: "promptStudio",
    faqKeys: ["howItWorks", "export", "data"],
    Component: PromptStudioTool,
  },
  {
    slug: "biblioteca-de-prompts",
    icon: Library,
    i18nKey: "bibliotecaPrompts",
    faqKeys: ["source", "favorites", "data"],
    Component: BibliotecaPromptsTool,
  },
  {
    slug: "diagnostico-maturidade",
    icon: Gauge,
    i18nKey: "diagnosticoMaturidade",
    faqKeys: ["free", "methodology", "data"],
    Component: DiagnosticoMaturidadeTool,
  },
  {
    slug: "calculadora-roi",
    icon: Calculator,
    i18nKey: "calculadoraRoi",
    faqKeys: ["accuracy", "export", "data"],
    Component: CalculadoraRoiTool,
  },
];

export function getAiLabTool(slug: string): AiLabToolDef | undefined {
  return AI_LAB_TOOLS.find((t) => t.slug === slug);
}
