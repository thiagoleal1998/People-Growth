import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["pt", "en"],
  defaultLocale: "pt",
  pathnames: {
    "/": "/",
    "/sobre": { pt: "/sobre", en: "/about" },
    "/sobre/[slug]": { pt: "/sobre/[slug]", en: "/about/[slug]" },
    "/sobre/o-que-e-o-grupo-festina": { pt: "/sobre/o-que-e-o-grupo-festina", en: "/about/what-is-grupo-festina" },
    "/cartao/[slug]": { pt: "/cartao/[slug]", en: "/card/[slug]" },
    "/curriculo": { pt: "/curriculo", en: "/resume" },
    "/portfolio": { pt: "/portfolio", en: "/portfolio" },
    "/portfolio/[slug]": { pt: "/portfolio/[slug]", en: "/portfolio/[slug]" },
    "/servicos": { pt: "/servicos", en: "/services" },
    "/servicos/[slug]": { pt: "/servicos/[slug]", en: "/services/[slug]" },
    "/conteudo": { pt: "/conteudo", en: "/content" },
    "/conteudo/[slug]": {
      pt: "/conteudo/[slug]",
      en: "/content/[slug]",
    },
    "/conteudo/[format]/categoria/[category]/[slug]": {
      pt: "/conteudo/[format]/categoria/[category]/[slug]",
      en: "/content/[format]/category/[category]/[slug]",
    },
    "/conteudo/colunista/[slug]": {
      pt: "/conteudo/colunista/[slug]",
      en: "/content/columnist/[slug]",
    },
    "/conteudo/colunistas": {
      pt: "/conteudo/colunistas",
      en: "/content/columnists",
    },
    "/conteudo/categoria/[slug]": {
      pt: "/conteudo/categoria/[slug]",
      en: "/content/category/[slug]",
    },
    "/conteudo/categorias": {
      pt: "/conteudo/categorias",
      en: "/content/categories",
    },
    "/cursos": { pt: "/cursos", en: "/courses" },
    "/laboratorio-ia": { pt: "/laboratorio-ia", en: "/ai-lab" },
    "/laboratorio-ia/[slug]": { pt: "/laboratorio-ia/[slug]", en: "/ai-lab/[slug]" },
    "/recursos": { pt: "/recursos", en: "/resources" },
    "/recursos/diagnostico-lideranca": { pt: "/recursos/diagnostico-lideranca", en: "/resources/leadership-assessment" },
    "/na-midia": { pt: "/na-midia", en: "/in-the-media" },
    "/ferramentas": { pt: "/ferramentas", en: "/tools" },
    // Produto novo (piloto), não a mesma coisa que "/ferramentas" acima
    // (aquela é a lista de ferramentas externas que a equipe usa) — slug
    // fixo nos dois idiomas, mesmo padrão de /people-growth etc.
    "/festina-tools": { pt: "/festina-tools", en: "/festina-tools" },
    "/festina-tools/[slug]": { pt: "/festina-tools/[slug]", en: "/festina-tools/[slug]" },
    // Terceiro produto digital gratuito do grupo — "academy" é a marca,
    // fixo nos dois idiomas (como /festina-tools acima); os sub-caminhos
    // (cursos/aulas/empresas/meus-cursos) traduzem normalmente.
    "/academy": { pt: "/academy", en: "/academy" },
    "/academy/cursos": { pt: "/academy/cursos", en: "/academy/courses" },
    "/academy/cursos/[slug]": { pt: "/academy/cursos/[slug]", en: "/academy/courses/[slug]" },
    "/academy/cursos/[slug]/aulas/[aula]": { pt: "/academy/cursos/[slug]/aulas/[aula]", en: "/academy/courses/[slug]/lessons/[aula]" },
    "/academy/empresas": { pt: "/academy/empresas", en: "/academy/business" },
    "/academy/meus-cursos": { pt: "/academy/meus-cursos", en: "/academy/my-courses" },
    "/depoimentos": { pt: "/depoimentos", en: "/testimonials" },
    "/esportes": { pt: "/esportes", en: "/sports" },
    "/nfl": { pt: "/nfl", en: "/nfl" },
    "/nba": { pt: "/nba", en: "/nba" },
    "/people-growth": { pt: "/people-growth", en: "/people-growth" },
    "/ponto-de-replica": { pt: "/ponto-de-replica", en: "/ponto-de-replica" },
    "/mea-sententia": { pt: "/mea-sententia", en: "/mea-sententia" },
    "/institucional": { pt: "/institucional", en: "/institutional" },
    "/institucional/[slug]": { pt: "/institucional/[slug]", en: "/institutional/[slug]" },
    "/faq": { pt: "/faq", en: "/faq" },
    "/contato": { pt: "/contato", en: "/contact" },
    "/cookies": { pt: "/cookies", en: "/cookies" },
    "/direitos-autorais": { pt: "/direitos-autorais", en: "/copyright-notice" },
    "/comentarios": { pt: "/comentarios", en: "/comment-guidelines" },
    "/normas-de-seguranca-e-privacidade": { pt: "/normas-de-seguranca-e-privacidade", en: "/security-privacy-standards" },
    "/termos-de-uso": { pt: "/termos-de-uso", en: "/terms-of-use" },
    "/buscar": { pt: "/buscar", en: "/search" },
  },
});

export type Locale = (typeof routing.locales)[number];
export type Pathnames = keyof typeof routing.pathnames;
