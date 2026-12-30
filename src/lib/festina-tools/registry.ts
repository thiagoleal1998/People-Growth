// Festina Tools — registro único das ferramentas. Adicionar uma nova
// ferramenta no futuro é só: 1 entrada aqui + o componente dela em
// src/lib/festina-tools/<slug>/ — a listagem (/festina-tools), o sitemap
// (src/app/sitemap.ts) e a página genérica ([slug]/page.tsx) não
// precisam de nenhuma outra mudança.
import type { ComponentType } from "react";
import { FileText, ClipboardList, Camera } from "lucide-react";
import { OrcamentoTool } from "./orcamento/OrcamentoTool";
import { OrdemServicoTool } from "./ordem-de-servico/OrdemServicoTool";
import { RelatorioFotograficoTool } from "./relatorio-fotografico/RelatorioFotograficoTool";

export type FestinaToolDef = {
  slug: string; // segmento da URL (/festina-tools/<slug>)
  icon: ComponentType<{ size?: number }>;
  // Chave dentro do namespace i18n "festinaTools.tools.<i18nKey>" — separada
  // do slug porque o slug vira URL (precisa de hífen) e a chave i18n segue a
  // convenção camelCase do resto de messages/*.json.
  i18nKey: string;
  faqKeys: string[]; // "festinaTools.tools.<i18nKey>.faq.<key>.q"/".a"
  Component: ComponentType;
};

export const FESTINA_TOOLS: FestinaToolDef[] = [
  {
    slug: "orcamento",
    icon: FileText,
    i18nKey: "orcamento",
    faqKeys: ["logo", "export", "data"],
    Component: OrcamentoTool,
  },
  {
    slug: "ordem-de-servico",
    icon: ClipboardList,
    i18nKey: "ordemServico",
    faqKeys: ["import", "export", "data"],
    Component: OrdemServicoTool,
  },
  {
    slug: "relatorio-fotografico",
    icon: Camera,
    i18nKey: "relatorioFotografico",
    faqKeys: ["photos", "export", "data"],
    Component: RelatorioFotograficoTool,
  },
];

export function getFestinaTool(slug: string): FestinaToolDef | undefined {
  return FESTINA_TOOLS.find((t) => t.slug === slug);
}
