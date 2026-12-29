# Roadmap de Melhorias — Auditoria Técnica Grupo Festina

Itens identificados na auditoria mas **não implementados nesta rodada**,
por exigirem aprovação explícita, uma tarefa isolada e testada, ou acesso
a uma ferramenta/ambiente que este não tem. Nenhum destes é urgente a
ponto de bloquear o que já foi corrigido.

## Precisa de aprovação explícita antes de mexer

- **Content-Security-Policy**: hoje deliberadamente ausente (comentário
  explícito em `next.config.ts`) porque o site embute YouTube e carrega
  GA4/Meta Pixel/LinkedIn Insight — um CSP mal calibrado quebra esses
  scripts silenciosamente. Proposta segura: introduzir primeiro em modo
  `Content-Security-Policy-Report-Only` (não bloqueia nada, só reporta
  violações), observar os relatórios por um tempo, só então promover para
  bloqueante com as diretivas já calibradas pelos dados reais.
- **Upgrade da cadeia do `cheerio`**: as 12 vulnerabilidades restantes do
  `npm audit` (ver `CHECKLIST_VALIDACAO.md`) só se resolvem com
  `npm audit fix --force`, que baixa o `cheerio` para uma versão major
  anterior (`0.22.0`). `cheerio` é usado em `src/lib/sports.ts` para o
  scraper de tabelas/jogos de futebol — uma tarefa separada, com teste
  manual do scraper antes/depois, é o caminho recomendado.
- **H1 duplicado e reorganização da home**: a home tem mais de um H1
  competindo semanticamente (achado da auditoria, ainda não corrigido).
  Por regra do próprio briefing da auditoria, qualquer reorganização
  estrutural da home precisa de uma proposta à parte, apresentada e
  aprovada antes de qualquer mudança visual/de layout.
- **Módulo "Festina SEO Intelligence"**: proposto no briefing original
  como um módulo novo dentro do admin. Por regra do próprio briefing,
  precisa de uma proposta técnica e de esforço antes de ser desenvolvido —
  não foi iniciado.

## Auditorias ainda não feitas (escopo do briefing original, não começado)

- **AEO/GEO mais a fundo**: além do `WebSite`/`SearchAction` e do
  `FAQPage` já existentes, não foi avaliado `llms.txt` (artefato
  experimental, sem padrão estabelecido ainda) nem outros sinais de
  "Generative Engine Optimization".
- **E-E-A-T / governança editorial**: não avaliado se os perfis de
  colunista têm sinais suficientes de expertise/autoridade
  (credenciais, `sameAs` para perfis profissionais, etc.) para o que o
  Google espera de conteúdo informativo/opinativo.
- **Dados estruturados adicionais**: `Person`/`ProfilePage` em
  `/sobre/[slug]` e `BreadcrumbList` em artigo/categoria — **implementados**
  nesta rodada (commit `f31b079`). Ainda não auditado: `ProfilePage` em
  `/conteudo/colunista/[slug]` (a outra página de colunista) e
  `BreadcrumbList` nas demais páginas internas (ex. `/portfolio/[slug]`,
  `/servicos/[slug]`).
- **CRO/growth**: nenhuma análise de funil, CTAs ou pontos de conversão
  foi feita.
- **Acessibilidade (WCAG 2.2 AA)**: auditados os elementos ícone-only
  (botões/links cujo único conteúdo é um ícone, sem texto) em todo o site
  público (`(public)/`, `cartao/[slug]`, `components/`) — **nenhum
  problema encontrado**: todos já tinham `aria-label`/`title`/texto
  visível. Ainda não auditado: contraste de cores, navegação/ordem de foco
  por teclado, rótulos de formulário, hierarquia de headings.
- **LGPD/privacidade**: confirmado — GA4, Meta Pixel e LinkedIn Insight
  carregam em `src/app/[locale]/layout.tsx` assim que configurados em
  `site_config`, sem nenhuma checagem de consentimento. O banner e a
  política de cookies afirmavam "não usamos cookies de rastreamento ou
  publicidade", o que era falso. **Por decisão explícita, só o texto foi
  corrigido** (commit `168d291`) — o comportamento de carregamento
  continua incondicional. Se no futuro quiser implementar consent-gating
  de verdade (bloquear os scripts até o clique em "Entendi"), a estrutura
  já existe: `CookieBanner.tsx` grava `localStorage["cookie-consent"]`, só
  falta o layout checar esse valor antes de renderizar os `<Script>` de
  analytics.
- **Auditoria de analytics/eventos**: não feita.
- **Core Web Vitals reais**: ver `CHECKLIST_VALIDACAO.md` — precisa de
  PageSpeed Insights/CrUX com a URL de produção.

## Itens de segurança de risco mais baixo, para revisão futura

- **`uploadPublicFile`** (anexos genéricos de cards de tarefas, só para
  usuários já logados): **corrigido parcialmente** — passou a rejeitar
  `text/html`, `application/xhtml+xml`, `image/svg+xml`, `text/xml` e
  `application/xml` (tipos que executam script se abertos direto pela URL
  pública do Storage), em vez de só aceitar qualquer `Content-Type`
  declarado pelo navegador. Continua sem sniff de bytes reais para os
  tipos permitidos (PDF, docx, etc.) — risco residual mais baixo porque
  esse endpoint já exige login (admin/equipe) e esses tipos não executam
  script ao abrir direto.
- **`robots.ts`**: só bloqueava `/admin/` e `/api/` — adicionados
  `/colunista/` e `/equipe/` (painéis internos logados, sem conteúdo
  público). `/tarefas/` ficou de fora de propósito (serve um preview real
  para quem não está logado, usado por bots de link-preview), mas a
  página `/tarefas/[id]` ganhou `robots: { index: false, follow: false }`
  para não ser indexada mesmo assim.

## Pós-deploy (uma vez só, depois que tudo acima for publicado)

- Reenviar o sitemap atualizado ao Google Search Console (URLs e datas
  mudaram em relação ao que já está indexado).
- Rodar o Google Rich Results Test na home (`WebSite`/`SearchAction`) e
  em um artigo de opinião (`OpinionNewsArticle`).
- Medir Core Web Vitals antes/depois do lazy-load dos embeds de YouTube
  da home.
