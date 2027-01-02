// Declarations of AI use shown at the end of an article (or, since the
// Academy, at the bottom of a course's public sidebar). The text follows
// the categories ticked in the editor: a single category gets its own
// declaration, a pair or a set of categories gets the combined wording,
// and anything not covered falls back to the default one. Templates use
// {subject}/{reviewerBy}/{reviewerOf} placeholders so the same wording
// works for both subjects — see SUBJECT_TOKENS below.

export const AI_USAGE_OPTIONS = [
  { value: "revisao", label: "Revisão textual" },
  { value: "aprimoramento", label: "Aprimoramento textual" },
  { value: "estruturacao", label: "Estruturação do conteúdo" },
  { value: "redacao", label: "Apoio na redação" },
  { value: "pesquisa", label: "Pesquisa e organização de informações" },
  { value: "analise", label: "Análise de dados" },
  { value: "combinado", label: "Uso combinado / múltiplas etapas" },
] as const;

export type AiDisclosureSubject = "article" | "course";

type Declaration = { pt: string; en: string };

// {subject}: "artigo"/"curso" (pt), "article"/"course" (en).
// {reviewerBy}: "pelo colunista"/"pela equipe da Festina Academy" (pt),
//   "by the columnist"/"by the Festina Academy team" (en) — used after
//   "revisado e validado"/"reviewed and validated".
// {reviewerOf}: "do colunista"/"da equipe da Festina Academy" (pt),
//   "the columnist"/"the Festina Academy team" (en) — used after
//   "responsabilidade"/"responsibility of".
const SUBJECT_TOKENS: Record<AiDisclosureSubject, { pt: { subject: string; reviewerBy: string; reviewerOf: string }; en: { subject: string; reviewerBy: string; reviewerOf: string } }> = {
  article: {
    pt: { subject: "artigo", reviewerBy: "pelo colunista", reviewerOf: "do colunista" },
    en: { subject: "article", reviewerBy: "by the columnist", reviewerOf: "the columnist" },
  },
  course: {
    pt: { subject: "curso", reviewerBy: "pela equipe da Festina Academy", reviewerOf: "da equipe da Festina Academy" },
    en: { subject: "course", reviewerBy: "by the Festina Academy team", reviewerOf: "the Festina Academy team" },
  },
};

const DECLARATIONS = {
  revisao: {
    pt: "Este {subject} foi revisado com o apoio de inteligência artificial para aprimoramento textual. O conteúdo e as opiniões apresentadas são de responsabilidade {reviewerOf}.",
    en: "This {subject} was reviewed with the support of artificial intelligence for textual improvement. The content and opinions presented are the responsibility of {reviewerOf}.",
  },
  revisaoAprimoramento: {
    pt: "Este {subject} contou com o apoio de inteligência artificial para revisão e aprimoramento textual. O conteúdo final foi revisado e validado {reviewerBy}.",
    en: "This {subject} was supported by artificial intelligence for textual review and improvement. The final content was reviewed and validated {reviewerBy}.",
  },
  estruturacao: {
    pt: "Este {subject} contou com o apoio de inteligência artificial na estruturação e organização do conteúdo. O texto final foi revisado e validado {reviewerBy}.",
    en: "This {subject} was supported by artificial intelligence in structuring and organizing the content. The final text was reviewed and validated {reviewerBy}.",
  },
  redacao: {
    pt: "Este {subject} contou com o apoio de inteligência artificial em etapas de redação e revisão. O conteúdo final foi revisado e validado {reviewerBy}.",
    en: "This {subject} was supported by artificial intelligence in writing and review stages. The final content was reviewed and validated {reviewerBy}.",
  },
  pesquisa: {
    pt: "Este {subject} contou com o apoio de inteligência artificial na pesquisa e organização de informações. As informações utilizadas foram revisadas e verificadas {reviewerBy}, que é responsável pelo conteúdo final publicado.",
    en: "This {subject} was supported by artificial intelligence in researching and organizing information. The information used was reviewed and verified {reviewerBy}, who is responsible for the final published content.",
  },
  analise: {
    pt: "Este {subject} contou com o apoio de inteligência artificial na análise e interpretação de dados. Os resultados e conclusões apresentados foram revisados e validados {reviewerBy}.",
    en: "This {subject} was supported by artificial intelligence in data analysis and interpretation. The results and conclusions presented were reviewed and validated {reviewerBy}.",
  },
  combinado: {
    pt: "Este {subject} contou com o apoio de inteligência artificial em diferentes etapas de seu processo de produção. O conteúdo final foi revisado e validado {reviewerBy}.",
    en: "This {subject} was supported by artificial intelligence at different stages of its production process. The final content was reviewed and validated {reviewerBy}.",
  },
  padrao: {
    pt: "Este {subject} contou com o apoio de inteligência artificial em seu processo de produção e revisão. O conteúdo final foi revisado e validado {reviewerBy}.",
    en: "This {subject} was supported by artificial intelligence in its production and review process. The final content was reviewed and validated {reviewerBy}.",
  },
} satisfies Record<string, Declaration>;

export function aiDisclosureText(usage: string[] | null | undefined, locale: string, subject: AiDisclosureSubject = "article"): string | null {
  const selected = new Set(usage ?? []);
  if (selected.size === 0) return null;

  let key: keyof typeof DECLARATIONS;
  if (selected.has("combinado") || selected.size >= 3) {
    key = "combinado";
  } else if (selected.size === 1) {
    key = selected.has("revisao") ? "revisao" : selected.has("aprimoramento") ? "revisaoAprimoramento" : selected.has("estruturacao") ? "estruturacao" : selected.has("redacao") ? "redacao" : selected.has("pesquisa") ? "pesquisa" : selected.has("analise") ? "analise" : "padrao";
  } else if (selected.size === 2 && selected.has("revisao") && selected.has("aprimoramento")) {
    key = "revisaoAprimoramento";
  } else {
    key = "padrao";
  }

  const localeKey = locale === "en" ? "en" : "pt";
  const template = DECLARATIONS[key][localeKey];
  const tokens = SUBJECT_TOKENS[subject][localeKey];
  return template.replace("{subject}", tokens.subject).replace("{reviewerBy}", tokens.reviewerBy).replace("{reviewerOf}", tokens.reviewerOf);
}
