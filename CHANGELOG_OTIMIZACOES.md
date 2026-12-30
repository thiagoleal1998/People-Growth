# Changelog de Otimizações — Auditoria Técnica Grupo Festina

Lotes de commits desta rodada de auditoria, do mais antigo ao mais recente.
Versão de `src/lib/version.ts` ao final: **3.77.0**.

## `e216ead` — Integra o Google PageSpeed Insights ao Festina SEO Intelligence (3.76.2 → 3.77.0)

- Chave de API fornecida pelo Gustavo (Google Cloud, "PageSpeed Insights
  API"), guardada em `PAGESPEED_INSIGHTS_API_KEY` no `.env.local` — nunca
  no banco, mesmo padrão já usado por `GOOGLE_SEARCH_CONSOLE_*` em
  `src/lib/search-console.ts`. **Falta adicionar a mesma variável nas
  Environment Variables do projeto na Vercel** para funcionar em produção
  (a varredura semanal via cron e o botão "Rodar verificação agora" do
  admin rodam em produção, não local).
- **`src/lib/pagespeed-insights.ts`** (novo): chama a API do PageSpeed
  Insights para uma URL, prioriza dados reais de campo (CrUX) sobre a
  simulação de laboratório (Lighthouse) quando a página já tem tráfego
  suficiente para o Google reportar CrUX.
- **`src/lib/seo-intelligence.ts`**: nova `getPageSpeedIssues()` — roda o
  PageSpeed Insights (estratégia mobile) só na home PT e EN, comparando
  contra os limiares oficiais do Google de Core Web Vitals (LCP, CLS,
  INP) e nota de performance. Chamada em toda varredura (manual ou
  agendada), não só na semanal — ao contrário do Search Console, o custo
  aqui é só alguns segundos extra de Lighthouse, não cota de API.
- Resolve o item que ficava bloqueado no roadmap desde a Fase 1 desta
  auditoria: confirmar o número real de produção (CrUX/campo, não lab) do
  LCP da home, até então preso por falta de API key própria.
- 4 novos tipos de problema (`poor_performance_score`, `poor_lcp`,
  `poor_cls`, `poor_inp`) — migração `120_seo_intelligence_pagespeed.sql`
  amplia o `CHECK` de `seo_intelligence_issues.issue_type`.
- Verificado: `tsc --noEmit`, `eslint` e `next build` limpos.

## `28a8a54` — Aplica correções seguras da auditoria técnica (3.65.2 → 3.66.0)

- **Dependências**: `npm audit fix` (sem `--force`) — atualiza `axios`,
  `next`, `parse5`, `semver`, `ws` dentro dos ranges já declarados no
  `package.json` (só `package-lock.json` mudou). Cadeia do `cheerio`
  deixada de fora de propósito.
- **`src/components/layout/CategoryNav.tsx`**: troca `Math.random()` por
  um PRNG com seed no dia atual (`dateSeed()` + `seededRandom()`) — a
  ordem/seleção de categorias do menu fica estável o dia inteiro.
- **`src/app/[locale]/layout.tsx`**: fallback do título da home de
  `"Festina"` para `"Grupo Festina | People & Growth, Ponto de Réplica e
  Mea Sententia"` (e versão em inglês). Valor real em
  `site_config.seo_meta_title_pt/en` também corrigido direto em produção
  via script pontual (estava com o literal `"Festina"`, não vazio).
- **`src/lib/supabase/storage.ts`**: `uploadPublicImage()` passa a
  sanitizar SVG (`sanitizeSvg()` — remove `<script>`, `<foreignObject>`,
  atributos `on*=` e `javascript:` em `href`/`xlink:href`) e validar GIF
  pelos bytes mágicos reais (`looksLikeGif()`), em vez de confiar só no
  `Content-Type` declarado pelo navegador.
- **`src/app/sitemap.ts`**: reescrito para resolver URLs por locale a
  partir de `routing.ts` em vez de prefixar `/en` na marra; adiciona
  `/servicos/[slug]`, `/portfolio/[slug]`, `/sobre/[slug]` e
  `/conteudo/colunista/[slug]`; `lastModified` vem de `updated_at` real
  (omitido quando não há tabela própria, em vez de `new Date()` fixo).
- **`src/app/[locale]/(public)/conteudo/[segment]/categoria/[category]/[slug]/page.tsx`**:
  JSON-LD do artigo emite `"OpinionNewsArticle"` quando
  `article.format === "opiniao"` (antes sempre `"NewsArticle"`);
  `dateModified` travado em `max(updated_at, datePublished)`.
- **`src/app/[locale]/(public)/page.tsx`**: os 3 `<iframe>` de YouTube
  (box ao vivo/replay, vídeo em destaque, Shorts) trocados por
  `<VideoFacade>` (miniatura + play sob clique, já usado no vídeo
  institucional).

## `ed6090c` — Adiciona canonical e hreflang em todas as páginas públicas (3.66.0 → 3.67.0)

- **`src/lib/seo-url.ts`** (novo): `resolveLocalizedPath()`/`localizedUrl()`
  (resolve uma rota por locale a partir de `routing.ts`) e
  `hreflangAlternates()` (monta `alternates.canonical`/`languages` pronto
  para um `generateMetadata`).
- Aplicado em **29 arquivos** de página pública + layout raiz: todas as
  páginas estáticas (`/sobre`, `/servicos`, `/portfolio`, `/cursos`,
  `/depoimentos`, `/faq`, `/ferramentas`, `/institucional`,
  `/laboratorio-ia`, `/mea-sententia`, `/na-midia`, `/people-growth`,
  `/ponto-de-replica`, `/recursos` (+ `diagnostico-lideranca`),
  `/curriculo`, `/contato`, `/conteudo` (+ `/categoria/[slug]`,
  `/colunista/[slug]`, `/[segment]/categoria/[category]/[slug]`)) e as
  dinâmicas (`/servicos/[slug]`, `/portfolio/[slug]`, `/sobre/[slug]`,
  `/sobre/o-que-e-o-grupo-festina`, `/institucional/[slug]`).
- **`src/app/[locale]/cartao/[slug]/page.tsx`**: canonical aponta para o
  perfil completo (`/sobre/[slug]`), não para o próprio cartão — evita
  competir como conteúdo duplicado contra a página "de verdade".
- **`src/app/[locale]/layout.tsx`**: `alternates` de fallback para
  qualquer página sem o próprio (na prática, só a home).

## `082ae92` — Adiciona schema.org WebSite com SearchAction (3.67.0 → 3.67.1)

- **`src/app/[locale]/layout.tsx`**: novo JSON-LD `WebSite` com
  `potentialAction: SearchAction` apontando para `/buscar?q={search_term_string}`
  (resolvido por locale via `localizedUrl()`), ao lado do `Organization`
  e `FAQPage` que já existiam.

## `f31b079` — Adiciona schema.org Person/ProfilePage e BreadcrumbList (3.67.1 → 3.68.0)

- **`src/app/[locale]/(public)/sobre/[slug]/page.tsx`**: JSON-LD
  `ProfilePage`/`Person` (cargo, bio, `sameAs` com LinkedIn/Instagram/site,
  `worksFor`) — a página não tinha nenhum dado estruturado antes.
- **`src/app/[locale]/(public)/conteudo/[segment]/categoria/[category]/[slug]/page.tsx`**
  e **`.../conteudo/categoria/[slug]/page.tsx`**: JSON-LD `BreadcrumbList`
  (Início → Categoria → Artigo / Início → Categoria).
- Corrigido durante a implementação: a URL do `Person` saiu duplicada
  (`localizedUrl()` já retorna a URL completa; um `${siteUrl}` extra na
  frente duplicava o domínio) — pego e corrigido antes do commit, via
  `curl` no HTML renderizado.

## `168d291` — Corrige texto do aviso e da política de cookies sobre rastreamento (3.68.0 → 3.68.1)

- **`src/components/layout/CookieBanner.tsx`** (texto em
  `messages/pt.json`/`en.json`) e **`src/lib/institutional-defaults.ts`**
  (política de cookies completa): o texto afirmava "não usamos cookies de
  rastreamento ou publicidade", mas GA4/Meta Pixel/LinkedIn Insight
  carregam sem checagem de consentimento quando configurados — achado de
  LGPD. Por decisão explícita, só o texto foi corrigido nesta rodada (ver
  `ROADMAP_MELHORIAS.md` para a opção de consent-gating de verdade, se
  decidido no futuro).

## Acessibilidade — varredura de elementos ícone-only (sem código alterado)

Agente dedicado varreu todo o site público (`(public)/`, `cartao/[slug]`,
`components/`) procurando botões/links cujo único conteúdo é um ícone sem
`aria-label`/`title`/texto visível. **Nenhum problema encontrado** — já
havia boa cobertura antes desta auditoria. Sem diff, sem commit.

## `a08e833` — Bloqueia upload de markup em anexos, robots.txt sem painéis internos e noindex em preview de tarefa (3.68.1 → 3.68.2)

- **`src/lib/supabase/storage.ts`**: `uploadPublicFile()` (anexos de
  cards de tarefas) passa a rejeitar `text/html`, `application/xhtml+xml`,
  `image/svg+xml`, `text/xml`, `application/xml` — tipos que, se abertos
  direto pela URL pública do Storage, executam script na origem do site.
- **`src/app/robots.ts`**: adiciona `/colunista/` e `/equipe/` ao
  `disallow` (painéis internos logados, sem conteúdo público).
  `/tarefas/` ficou de fora de propósito.
- **`src/app/tarefas/[id]/page.tsx`**: ganha `robots: { index: false,
  follow: false }` — a página de preview de tarefa (usada por bots de
  link-preview tipo WhatsApp/Slack) continua acessível para esses bots,
  mas não deve aparecer no Google.

## `5ed5b7a` — Corrige contraste WCAG de --site-faint no modo claro (3.68.2 → 3.68.3)

- **`src/app/globals.css`**: `--site-faint` (modo claro) escurecido de
  `#94a3b8` para `#818ea0` — o original falhava até o piso de 3:1 do WCAG
  (2.56:1 sobre `--site-bg`, 2.32:1 sobre `--site-surface-alt`), usado em
  92 lugares em 35 arquivos. Contraste calculado pela fórmula oficial do
  WCAG (luminância relativa), não "no olho" — ver `ROADMAP_MELHORIAS.md`
  para a tabela completa e o que ainda precisa de revisão caso a caso.

## `424a8de` — Completa BreadcrumbList e ProfilePage nas páginas públicas restantes (3.68.3 → 3.69.0)

- **`src/app/[locale]/(public)/servicos/[slug]/page.tsx`** e
  **`.../portfolio/[slug]/page.tsx`**: ganham `BreadcrumbList`
  (Início → Serviços/Portfólio → item), mesmo padrão já usado no artigo e
  na página de categoria — verificado ao vivo (`curl` contra um build de
  produção local) para `/servicos/consultoria-estrategica`.
- **`src/app/[locale]/(public)/conteudo/colunista/[slug]/page.tsx`**:
  ganha o mesmo `ProfilePage`/`Person` JSON-LD que já existia só em
  `/sobre/[slug]` — verificado ao vivo contra `/conteudo/colunista/
  gustavo-monken`.

## `2d60068` — Corrige rótulos de formulário e H1 duplicado em /esportes (3.69.0 → 3.69.1)

Auditoria feita por um agente em background (fork read-only, sem edição),
cobrindo rótulo de formulário e hierarquia de headings em todo o site
público. Achados corrigidos:

- **Rótulos de formulário**: `ContactForm.tsx`, `ErrorReportButton.tsx` —
  `<label>` era um irmão visual do campo, sem `htmlFor`/`id` (clique no
  texto não focava o campo, leitor de tela não anunciava a associação de
  forma confiável); corrigido com `useId()` + par `htmlFor`/`id`.
  `LeadershipAssessmentTool.tsx` tinha o mesmo problema no `FieldBlock`
  compartilhado por 10 campos — corrigido uma vez só no componente
  (`useId()` + `cloneElement` injetando o `id` no filho), sem precisar
  tocar cada chamada. `CommentForm.tsx`, `NewsletterForm.tsx`,
  `ResourceDownloadButton.tsx`, `SiteSearchBar.tsx` tinham campos só com
  `placeholder` (que some ao focar/digitar e não é um nome acessível
  confiável) e nenhum rótulo visível por design — ganharam `aria-label`
  com o mesmo texto do placeholder, sem mudar a aparência. Verificado ao
  vivo (`curl` contra build de produção local) que `htmlFor`/`id` batem
  no HTML renderizado.
- **H1 duplicado em `/esportes`**: a página sempre renderizava o `<h1>`
  "Esportes" do topo **e** o `<h1>` da aba ativa (Notícias/Brasileirão/
  NFL/NBA/Fórmula 1) juntos — confirmado nas 5 abas. Os 5 títulos de aba
  viraram `<h2>`; "Esportes" fica como único `<h1>` da página. Verificado
  ao vivo nas 5 abas via `curl`.
- **Não corrigido ainda**: a home também renderiza dois `<h1>` juntos
  (artigo em destaque + hero de marketing) — esse é exatamente o item que
  o briefing original da auditoria marcou como precisando de aprovação
  explícita antes de mexer (reorganização estrutural da home), então fica
  pendente de decisão do usuário em vez de ser corrigido agora.

## `5ccc790` — Corrige navegação por teclado no site público (3.69.1 → 3.70.0)

Último item da auditoria WCAG 2.2 AA que não precisava de aprovação
(auditoria feita por um agente em background, fork read-only). Achados
corrigidos:

- **Skip-to-content**: não existia. Novo componente
  `src/components/layout/SkipToContentLink.tsx` (visualmente oculto até
  receber foco, via CSS `:focus` puro — não `onFocus`/`onBlur`, porque é
  um Server Component e um handler inline num elemento DOM cru quebraria
  a página em produção) + `id="main-content"` no `<main>` de
  `[locale]/(public)/layout.tsx`. Antes, um usuário de teclado precisava
  tabular pela barra utilitária e todo o menu em toda página.
- **`outline:none` sem substituto**: 5 campos do site público perdiam o
  anel de foco do navegador sem nada no lugar (`ContactForm`,
  `CommentForm`, `NewsletterForm`, `SiteSearchBar`,
  `ArticlesExplorer.tsx` — este último também ganhou `aria-label`, não
  tinha rótulo algum). Corrigido com duas classes novas em `globals.css`
  (`.site-input-focus-ring` — anel azul, para campos sobre fundo claro;
  `.site-search-input` — anel branco, para o campo translúcido sobre a
  navbar escura).
- **Lightbox de imagem só por mouse**: `useImageLightbox` (usado pelo
  corpo do artigo, páginas institucionais, comentários/chamados) abria o
  zoom com um listener de `click` cru num `<img>` solto dentro do HTML do
  markdown-lite — `<img>` nunca recebe foco de teclado, então o recurso
  era inacessível via teclado. `src/lib/markdown-lite.ts` passa a emitir
  `tabindex="0" role="button" aria-label="Ampliar imagem"` nas duas
  figuras com zoom; `useImageLightbox` ganhou um listener de `keydown`
  (Enter/Espaço) ao lado do de `click`.
- **Modais sem trap de foco/Escape/retorno de foco**: `ImageLightbox`,
  `ZoomableAvatar` e o diálogo de `ErrorReportButton` eram overlays
  `position:fixed` sem `role="dialog"`, sem fechar com Escape, sem mover
  o foco para dentro ao abrir nem devolver ao gatilho ao fechar — um
  usuário de teclado conseguia tabular por trás do overlay escurecido.
  Corrigido nos três: foco vai para o botão de fechar (ou, no caso do
  `ErrorReportButton`, um trap completo por `Tab`/`Shift+Tab` entre todos
  os campos do formulário, via `querySelectorAll` de elementos
  focáveis) ao abrir, Escape fecha, foco volta para o elemento que abriu
  o modal ao fechar.
- Verificado ao vivo (`curl` contra build de produção local): skip-link e
  `id="main-content"` na home, `tabindex`/`role` nas imagens de um
  artigo real, botão do `ZoomableAvatar` intacto em `/sobre/[slug]`.

## `1711273` — Corrige H1 duplicado da home e adiciona CSP Report-Only (3.70.0 → 3.71.0)

Decisões do usuário sobre os itens que precisavam de aprovação explícita:

- **H1 duplicado da home**: a home sempre renderizava dois `<h1>` juntos
  — o título do artigo em destaque (ou a versão "special feature", os
  dois mutuamente exclusivos entre si) e, mais abaixo, a tagline de
  marketing fixa ("Grupo Festina... com propósito"), que é incondicional.
  **Decisão do usuário**: a tagline de marketing vira `<h2>`; o artigo em
  destaque fica como único H1 da home — reflete melhor o que a página
  mostra no momento (SEO/AEO), zero mudança visual. Verificado ao vivo.
- **Content-Security-Policy**: adicionado em modo
  `Content-Security-Policy-Report-Only` (não bloqueia nada, só reporta)
  em `next.config.ts`, calibrado contra todo script/embed externo que o
  código realmente carrega (GA4, Meta Pixel, LinkedIn Insight, YouTube,
  Vimeo, embed do Instagram, Storage do Supabase). **Decisão do
  usuário**: os relatórios de violação vão para os Function Logs do
  Vercel (não um novo painel no admin) — nova rota
  `src/app/api/csp-report/route.ts` recebe o POST do navegador
  (`report-uri`/`report-to`) e faz `console.error`, sem gravar nada no
  banco. Verificado ao vivo que o header aparece e o endpoint responde
  204. Próximo passo (fora desta rodada): observar os relatórios reais
  em produção por um tempo antes de promover para uma política
  bloqueante.

## `486b94f` — Resolve parte das vulnerabilidades da cadeia do cheerio (3.71.0 → 3.71.1)

**Decisão do usuário**: fazer o upgrade agora, testando o scraper de
futebol antes/depois. Resultado real, não o que a proposta original
assumia:

- Capturado um baseline ao vivo (`curl` contra build de produção local)
  da tabela de classificação do Brasileirão e da seção "Jogos da rodada"
  de `/esportes?tab=brasileirao` (as duas usam `cheerio` em
  `src/lib/sports.ts`) antes de qualquer mudança de dependência.
- **Tentativa 1 (revertida)**: `package.json`'s `overrides` forçando
  `domutils@^4.1.2`/`htmlparser2@^12.0.0`/`css-what@^8.1.0` (as versões
  corrigidas) sem tocar o `cheerio` em si (que já estava na última
  versão, `1.2.0` — não havia upgrade de `cheerio` possível, só das suas
  dependências internas). **Quebrou de verdade**: `/esportes?tab=
  brasileirao` passou a dar erro 500 em produção,
  `TypeError: b.isTag is not a function` — a versão mais nova de
  `domutils` não é compatível com o `css-select`/`cheerio-select` que o
  `cheerio@1.2.0` publicado ainda assume. Confirmado ao vivo antes de
  reverter, não só por inspeção de código.
- **Aplicado de verdade**: só o `parse5`/`parse5-htmlparser2-tree-
  adapter`/`parse5-parser-stream` via `overrides` (`^8.1.1`/`^8.0.2`/
  `^8.1.1`) — resolve a vulnerabilidade do `parse5` sozinha (DoS por
  par substituto malformado), sem tocar na cadeia `domutils`/
  `htmlparser2`/`css-what`. `npm audit` cai de 12 para **9**
  vulnerabilidades. Verificado ao vivo: saída da tabela de classificação
  e da seção de jogos **idêntica, token a token**, ao baseline capturado
  antes.
- **As 9 vulnerabilidades restantes (domutils/htmlparser2/css-what)
  ficam de fato bloqueadas no upstream**: só se resolvem quando o
  `cheerio` publicar uma versão nova que já declare essas versões mais
  novas como dependência própria (hoje `cheerio@1.2.0`, a mais recente,
  ainda declara `domutils: ^3.2.2`) — forçar via `overrides` quebra o
  scraper, confirmado nesta rodada. Voltar a tentar quando o `cheerio`
  lançar uma versão nova, ou se `npm audit` reportar um caminho de
  correção diferente no futuro.

## `b85808c` — Implementa Fase 1 do módulo Festina SEO Intelligence (3.71.1 → 3.72.0)

- **Migração nova `118_seo_intelligence.sql`** (**ainda não rodada no
  Supabase** — precisa ser colada no SQL editor antes de a funcionalidade
  abaixo funcionar de verdade): cria `seo_intelligence_runs` (uma linha
  por execução da varredura: status, páginas verificadas, problemas
  encontrados) e `seo_intelligence_issues` (um problema por página, com
  tipo/severidade/descrição), ambas com RLS restrita a `admin`.
- **`src/lib/seo-intelligence.ts`**: crawler que lê o próprio
  `/sitemap.xml` do site (até 250 páginas, 8 em paralelo) e, por página,
  via regex sobre o HTML cru — deliberadamente sem `cheerio`, por
  precaução depois do incidente da cadeia `domutils`/`htmlparser2`
  documentado acima — verifica: status HTTP ≠ 200 (link quebrado,
  severidade alta), `<link rel="canonical">` ausente (média),
  `<link rel="alternate" hreflang>` ausente (média), nenhum
  `<script type="application/ld+json">` (baixa) ou um bloco que falha
  `JSON.parse` (alta).
- **`src/app/api/admin/seo-intelligence/run/route.ts`**: rota
  `POST` restrita a `admin` (`maxDuration = 180`) que roda o crawler,
  grava os problemas encontrados e atualiza o status da execução
  (`completed`/`failed` com a mensagem de erro).
- **Nova aba "Diagnóstico"** em Configurações → SEO, GEO & AEO
  (`src/app/admin/(dashboard)/seo/SeoIntelligencePanel.tsx`, novo; `SeoTabs.tsx`
  e `ConfiguracoesTabs.tsx` ajustados para buscar e repassar os dados):
  mostra a última execução (data, status, páginas verificadas, problemas
  encontrados), um botão "Rodar verificação agora" e a lista de problemas
  ordenada por severidade. Renderizada **fora** do `<form>` de
  Configurações (não é um campo pra salvar, é um botão que dispara a
  varredura) para não virar um `<form>` aninhado.
- **`src/types/database.types.ts`**: entradas manuais para as duas
  tabelas novas, seguindo o mesmo padrão já usado para `error_reports`.
- Verificado: `tsc --noEmit`, `eslint` e `next build` limpos; servidor de
  produção real testado ao vivo — página de Configurações redireciona
  (307) para o login sem sessão e a rota `POST` retorna 403 sem sessão de
  admin, confirmando que nada quebra mesmo sem a migração rodada (o
  `Promise.all` da página tolera a tabela inexistente, como já acontece
  hoje com `notification_templates` antes da migração 067).
- **Fases 2 e 3 do módulo** (agendamento automático, checagem automática
  de contraste/heading, integração com Search Console) continuam
  pendentes de aprovação — ver `ROADMAP_MELHORIAS.md` e
  `PROPOSTA_SEO_INTELLIGENCE.md`.

## `0bd5900` — Implementa Fases 2 e 3 do módulo Festina SEO Intelligence (3.72.0 → 3.73.0)

- **Migração nova `119_seo_intelligence_fase2.sql`** (**ainda não rodada no
  Supabase**): adiciona `seo_intelligence_runs.trigger_type`
  (`manual`/`scheduled`) e amplia o `CHECK` de `issue_type` para os 5 tipos
  novos abaixo; semeia o template de notificação do alerta de severidade
  alta (mesmo padrão incremental de `104_tasks_notification_templates.sql`).
- **Agendamento automático + histórico**: novo
  `src/app/api/cron/seo-intelligence/route.ts` (gatilho `CRON_SECRET`,
  mesmo padrão de `find-deals`/`social-followers`), registrado em
  `vercel.json` para rodar toda segunda-feira às 6h. A lógica de "criar
  execução → rodar → gravar problemas → atualizar status → alertar" foi
  extraída para `src/lib/seo-intelligence-run.ts`, compartilhada pela rota
  manual e pela agendada (só o `trigger_type` e se roda a checagem do
  Search Console mudam). A aba "Diagnóstico" agora mostra as últimas 10
  execuções (data, gatilho manual/agendado, status, páginas, problemas) e
  permite clicar em qualquer uma para ver os problemas daquela execução
  específica, não só da mais recente.
- **Contraste de cores automatizado** (`checkDesignSystemContrast` em
  `src/lib/seo-intelligence.ts`): a cada varredura, busca o CSS real
  publicado (via a tag `<link rel="stylesheet">` que a home já carrega —
  não um valor copiado à mão, para não parar de pegar uma regressão futura
  numa variável `--site-*`) e roda a mesma fórmula de luminância relativa
  do WCAG usada para corrigir `--site-faint` nesta auditoria, nos 8 pares
  texto/fundo que os componentes realmente usam, nos dois temas.
  **Already found a real, previously-unaudited issue on first run**:
  `--site-muted` sobre `--site-surface-alt` no modo claro está em 4.31:1
  (mínimo 4.5:1) — não fazia parte do que foi corrigido nesta auditoria
  (só `--site-faint` tinha sido medido); fica registrado para decisão
  futura, não corrigido agora (fora do escopo deste commit).
- **Hierarquia de headings automatizada** (`checkHeadingHierarchy`,
  reaproveitando o HTML que cada página já busca, sem requisição extra):
  reporta H1 ausente/duplicado e o primeiro salto de nível de heading por
  página. Rodando contra produção, confirma os ~10 casos de salto
  H1→H3/H1→H4 que o fork de auditoria desta sessão já tinha encontrado
  manualmente (ver `ROADMAP_MELHORIAS.md`) — agora automatizado.
- **Declínio de posição/CTR via Search Console** (`getPagePositionChanges`
  em `src/lib/search-console.ts`, `getSearchConsoleDeclineIssues` em
  `seo-intelligence.ts`): compara os últimos 28 dias com os 28 anteriores,
  por página, e sinaliza queda de posição (>5) ou de CTR (>30% relativo)
  em páginas com tráfego real no período anterior (piso de 10
  impressões). Roda **só** na varredura agendada semanal, não no botão
  manual — evita gastar a cota da API do Search Console a cada clique.
  Testado ao vivo contra o Search Console real da produção: encontrou 4
  páginas com queda real (incluindo a home, cujo CTR caiu de ~38% para
  ~9% apesar da posição ter melhorado).
- **Alerta de problema novo de severidade alta**: depois de cada
  varredura (manual ou agendada), compara os problemas de severidade alta
  encontrados com os da execução anterior; se houver algum novo (mesma
  página + mesmo tipo não existia antes), notifica todos os admins
  (sino + push, reaproveitando `src/lib/notify.ts`) com link direto para
  a aba Diagnóstico.
- Verificado: `tsc --noEmit`, `eslint` e `next build` limpos; crawler
  completo rodado ao vivo contra a produção real (208 páginas, achou os
  103 saltos de heading e o problema de contraste citados acima); a
  comparação do Search Console também rodada ao vivo com credenciais
  reais; servidor de produção testado — página de Configurações
  redireciona sem sessão, rota manual retorna 403 sem admin, rota de cron
  retorna 401 sem o `CRON_SECRET` certo.
- Fases 2/3 implementadas **não incluem** a parte de "páginas indexadas
  vs. no sitemap mas não indexadas" (precisaria da API de Index
  Coverage/URL Inspection do Search Console, uma chamada por URL, cota
  separada) — deixada de fora de propósito, como a proposta já sinalizava
  como incerta; ver `PROPOSTA_SEO_INTELLIGENCE.md`.

## `e6604c7` — Corrige os 104 problemas de SEO encontrados e adiciona exportação do diagnóstico em Word (3.73.0 → 3.74.0)

- **Raiz dos 103 "saltos de heading"**: não eram 103 problemas distintos —
  colapsam em 3 bugs de template:
  - **Rodapé** (`src/components/layout/FooterSection.tsx`): os títulos das
    colunas ("Navegação"/"Serviços"/"Recursos") eram `<h4>`, gerando salto
    em qualquer página cujo conteúdo principal termina em `<h2>`. Trocado
    para `<h2>` — matematicamente seguro para qualquer nível de heading que
    o conteúdo principal da página tenha alcançado, e sem nenhuma mudança
    visual (`.ft-heading` estiliza por classe, não por tag).
  - **Corpo do artigo** (`src/components/ArticleBody.tsx`): adicionado um
    `<h2>` visualmente oculto imediatamente antes do corpo renderizado,
    garantindo H1→H2 mesmo quando o primeiro subtítulo do autor no Markdown
    já começa em `###` — sem alterar o conteúdo publicado dos artigos.
  - **Página do colunista, hubs de sub-marca** (`/conteudo/colunista/[slug]`,
    `/people-growth`, `/mea-sententia`, `/ponto-de-replica`): H1 seguido
    direto de cards em `<h3>`, sem nenhum `<h2>` entre eles. Adicionado um
    `<h2>` — visível ("Artigos"/"Projetos") na página do colunista, oculto
    nos 3 hubs de sub-marca.
  - **Achado paralelo, não corrigido agora**: 13 dos 48 artigos publicados
    usam `###` em vez de `##` no primeiro subtítulo do corpo (padrão de
    autoria, confirmado lendo `content_pt`/`content_en` direto no banco —
    não é bug do `markdown-lite.ts`, que renderiza ambos corretamente). Isso
    também zera a lista de "capítulos" desses 13 artigos. Não alterado
    nesta rodada por tocar conteúdo editorial já publicado — decisão de
    reescrever ou não fica para o usuário.
- **Contraste insuficiente**: `--site-muted` no modo claro (`globals.css`),
  achado pela própria varredura (citado como pendente no commit anterior),
  ajustado de `#64748b` para `#5f6e84` (`~5.19:1` em branco / `~4.69:1` em
  `--site-surface-alt`, ambos acima do piso AA de 4.5:1). Modo escuro já
  passava (7.34:1/6.79:1) e não foi tocado.
- **Verificado**: varredura completa (208 páginas) contra um build local
  com as correções, duas rodadas (a segunda depois de um primeiro resultado
  ainda mostrar os 3 hubs de sub-marca) — resultado final `{}` (zero
  problemas de qualquer tipo). `tsc --noEmit`, `eslint` e `next build`
  limpos. A varredura agendada real que rodou contra produção durante esta
  mesma janela (ver aba Diagnóstico) ainda reporta os 108 problemas
  antigos — **esperado**, a produção só reflete essas correções depois do
  deploy deste commit.
- **Exportação do diagnóstico em Word, com pré-visualização** — mesmo
  padrão já usado em Relatórios (`documentos/relatorios/WordReportPreview.tsx`
  → `export-preview`/`export-word`):
  - `src/lib/seo-intelligence-types.ts` (novo): tipos/rótulos de
    `SeoIssueType`/`SeoIssueSeverity` isolados num arquivo sem dependência
    de servidor — `seo-intelligence.ts` importa `search-console.ts`
    (que puxa `google-auth-library`/`child_process`), então o client
    component `SeoIntelligencePanel.tsx` não pode importar direto dele sem
    quebrar o build do Turbopack (erro real encontrado e corrigido nesta
    mesma rodada).
  - `src/lib/seo-intelligence-report.ts` (novo): busca a execução (mais
    recente ou por `runId`) e seus problemas, somente leitura.
  - `src/app/api/admin/seo-intelligence/export-preview/route.ts` (novo,
    JSON) e `.../export-word/route.ts` (novo, gera o `.docx` via `docx` +
    `sharp`, logo/decoração de `site_config`, autor resolvido por
    `resolveReportAuthor` — mesma lib do export de Relatórios) — gate
    `profile.role === "admin"`, igual ao resto do módulo SEO Intelligence
    (não o gate de founder usado em Relatórios).
  - `src/app/admin/(dashboard)/seo/SeoReportWordPreview.tsx` (novo): modal
    de pré-visualização com logo, resumo da execução, contagem por
    severidade e a lista de problemas, com botão "Baixar documento (.docx)".
  - Verificado lendo os dados reais do banco (sem escritas) e montando o
    `.docx` fora do servidor HTTP: arquivo válido (assinatura ZIP `PK`,
    645KB com a execução real de 108 problemas), conteúdo conferido
    descompactando e lendo `word/document.xml` (título, rótulos de
    severidade e de tipo de problema presentes).

## `cf275d7` — Restaura os capítulos dos 13 artigos que usavam ### em vez de ## (decisão explícita do usuário) (3.74.0 → 3.74.1)

- **Gravação direta em produção** (`articles.content_pt`/`content_en`),
  por decisão explícita do usuário: nos 13 artigos identificados na
  auditoria anterior como "H3-only" (usavam `###` em todos os subtítulos,
  nunca `##`), todas as ocorrências de `### ` foram trocadas para `## `
  (2 desses 13 têm `content_pt` **e** `content_en` afetados — 11 artigos,
  13 campos no total). Promover para `##` restaura a lista de "capítulos"
  desses artigos (`extractH2Headings` só enxerga `##`), sem criar nenhum
  salto de heading novo (iam de H1 direto para H3; agora é H1→H2, cada
  subtítulo vira um capítulo).
- **Verificado**: nova varredura do banco confirma 0 artigos "H3-only"
  restantes (eram 13); conferido ao vivo em produção
  (`voce-conhece-o-sistema-unico-de-saude-sus`) que os 3 subtítulos agora
  renderizam como `<h2 id="...">` e a navegação de capítulos (`href="#..."`)
  aponta para eles corretamente — a mudança é só de dados, sem deploy de
  código necessário para esse efeito.

## `3c3e804` — Corrige LCP da home e um bug real de contraste nos badges de categoria (3.74.1 → 3.74.2)

- **LCP da home**: auditado com Lighthouse local (ambiente sandbox sem
  throttling artificial, já que o throttling simulado padrão produzia
  números irreais de >28s por somar com a própria rede do ambiente) —
  achado real: a imagem do "Destaque especial" (`src/app/[locale]/(public)/page.tsx`)
  não tinha `fetchpriority="high"`, mesmo sendo o elemento de LCP e já
  sendo descoberta no HTML inicial sem lazy-load. Adicionado o atributo;
  verificado que o "resource load delay" dessa imagem cai de ~1751ms para
  ~50ms no breakdown do próprio Lighthouse (o restante da variação entre
  rodadas é ruído do servidor local frio vs. produção com CDN, não da
  correção).
- **Bug real de contraste nos badges de categoria** (achado ao investigar
  o item "cor azul de marca sobre fundos escuros" do roadmap, que esperava
  ~73 ocorrências isoladas de ler uma a uma): o padrão de badge de
  categoria (fundo translúcido na cor da categoria + texto na própria cor,
  `backgroundColor: \`${color}25\`, color: category.color`) aparecia **só**
  sobre fundos escuros (hero do artigo, hero da página de categoria,
  thumbnail de fallback nas listagens/página do colunista) em 5 lugares —
  nunca sobre os cards claros. Trocar para fundo sólido + texto branco
  fixo (como uma variante irmã já fazia corretamente num card) revelou um
  problema maior: consultando as 20 categorias reais no banco, **11 das
  20 falham contraste de texto branco sobre a própria cor** (ex. `#FFB703`
  amarelo: 1,75:1; `#14d21a` verde: 2,05:1; `#C89A4A` dourado: 2,57:1) —
  branco fixo pioraria a maioria dos casos reais, não só o azul.
  **Corrigido com `src/lib/color-contrast.ts`** (novo): `readableTextOn()`
  calcula a luminância relativa (fórmula do WCAG) e escolhe branco ou
  `#0d1b2a` (a cor escura já usada nos heróis), o que der maior contraste
  contra a cor de fundo — confirmado que as 6 cores de categoria
  realmente em uso passam AA (≥4,5:1, pior caso 4,62:1) com essa escolha.
  Aplicado nos 5 lugares (`ArticlesExplorer.tsx` ×2, página do artigo,
  página de categoria, página do colunista) mais `ArticlePreviewFrame.tsx`
  (preview admin/colunista, mesmo padrão). Verificado ao vivo num build
  local: badge dourado (`Cultura`) agora renderiza `color:#0d1b2a`, badge
  azul (`Negócios`) continua `color:#ffffff` — ambos corretos.
- **Investigado, não alterado**: inspeção via Search Console API (URL
  Inspection) mostrou `https://grupofestina.com.br/pt` e `/en` como
  "Duplicate without user-selected canonical" aos olhos do Google, com
  `googleCanonical` apontando para a raiz `/` (que 307-redireciona para
  `/pt`) — apesar do `<link rel="canonical">`/hreflang do próprio site já
  estarem corretos (confirmado lendo o HTML ao vivo) e do sitemap nunca
  listar a raiz. A causa é o Google não tratar um redirect 307 (temporário)
  como sinal forte de canonicalização. A correção óbvia (trocar para 308)
  foi **descartada de propósito**: next-intl usa 307 deliberadamente para
  o redirecionamento de locale por `Accept-Language`, e um 308 seria
  cacheado permanentemente pelo navegador, prendendo um visitante no
  idioma errado em visitas futuras — pior problema real do que o verdict
  "NEUTRAL" (não bloqueia indexação) do Search Console. Fica registrado
  como comportamento esperado, não um bug a corrigir.
- **Bloqueado**: medir Core Web Vitals reais via PageSpeed Insights API
  pública — cota diária já esgotada no lado do Google para chamadas sem
  API key (`429 Quota exceeded`); precisa de uma API key própria (gratuita,
  2 min em console.cloud.google.com) para automatizar no futuro, ou do
  usuário rodar manualmente em pagespeed.web.dev.
- **E-E-A-T revisitado**: o schema `Person` da página do colunista já
  inclui `sameAs` (LinkedIn/Instagram/site), `jobTitle`, `worksFor`,
  `email`, `image` — não faltava nada no código. Lacuna real é de dados,
  não de código: 4 dos 17 colunistas ativos não têm nenhum link social
  cadastrado (`sameAs` vazio) e 1 não tem bio — gap editorial, não
  corrigido aqui (exigiria preencher dados reais dos colunistas, fora do
  escopo técnico).
- Verificado: `tsc --noEmit`, `eslint` e `next build` limpos.

## `599bf66` — Adiciona rastreamento de conversão (GA4/Meta Pixel) nos pontos reais de captação de lead (3.74.2 → 3.75.0)

- **Achado da auditoria de analytics/eventos**: `src/app/[locale]/layout.tsx`
  carrega GA4 (`gtag.js`), Meta Pixel e LinkedIn Insight Tag, mas só dispara
  o evento automático de `PageView` — nenhum dos 4 pontos reais de captação
  de lead do site público (`ContactForm`, `NewsletterForm`,
  `ResourceDownloadButton` quando `leadRequired`, `LeadershipAssessmentTool`)
  disparava qualquer evento de conversão. Na prática, qualquer campanha paga
  (Google Ads via GA4, Meta/Instagram Ads) não tinha como otimizar para leads
  reais — só para visualizações de página.
- **Corrigido**: novo helper client-safe `src/lib/analytics-events.ts`
  (`trackConversion()`), defensivo quanto a `window.gtag`/`window.fbq` não
  existirem ainda (scripts carregam com `strategy="afterInteractive"`),
  chamado logo após o sucesso real de cada ação:
  - `ContactForm` → evento `contact_form` (GA4) / `Contact` (Meta Pixel).
  - `NewsletterForm` → `newsletter_signup` / `Lead`.
  - `ResourceDownloadButton` → `resource_download` / `Lead`, **só** quando o
    download exige e-mail (`leadRequired`) — um download aberto sem captar
    e-mail não é um lead de verdade, e marcá-lo como `Lead` para as
    plataformas de anúncio poluiria os públicos de lookalike construídos
    em cima desse evento.
  - `LeadershipAssessmentTool` → `leadership_assessment` / `Lead`.
  - LinkedIn Insight Tag (`lintrk`) **não** foi incluído de propósito: um
    evento de conversão nele exige um `conversion_id` numérico configurado
    antes no LinkedIn Campaign Manager, que não existe hoje em
    `site_config` — fica para quando o usuário criar um lá.
- **Verificado**: `tsc --noEmit`, `eslint` e `next build` limpos. Rodado um
  servidor local (`next start`) apontando para a mesma `site_config` real de
  produção e automatizado via Playwright (instalado temporariamente,
  `--no-save`, sem tocar `package.json`/`package-lock.json`) com a API de
  `/api/contact` e `/api/newsletter` mockada (sem gravar nada real no
  banco): confirmado que o `ContactForm` e o `NewsletterForm` realmente
  empurram `["event","contact_form",...]`/`["event","newsletter_signup",...]`
  para `window.dataLayer` (o script **real** do GA4 de produção, não um
  mock) e chamam `fbq("track","Contact"/"Lead")` — confirmando de quebra que
  GA4 e Meta Pixel já estão configurados e ativos em produção.
  `ResourceDownloadButton`/`LeadershipAssessmentTool` seguem exatamente o
  mesmo padrão de chamada (mesma função, mesmo ponto — logo após
  `res.ok`), mas não foram verificados pelo mesmo teste de navegador real:
  a automação do fluxo de 4 etapas do diagnóstico de liderança esbarrou em
  algo no próprio GTM/Enhanced Measurement do Google (que instrumenta
  formulários automaticamente, visto no atributo `data-gtm-form-interact-id`
  que ele injeta) interceptando o `submit` simulado antes de chegar ao
  React — não reproduzido com um clique real de usuário, mas que impediu
  terminar esse teste automatizado especificamente; cobertos por
  revisão de código (mesmo padrão, `tsc`/`eslint`/build limpos) em vez de
  teste de navegador ponta a ponta.

## `1f1a499` — Bloqueia GA4/Meta Pixel/LinkedIn até o clique em "Entendi" no banner de cookies (3.75.0 → 3.75.1)

- **Decisão explícita do usuário** (revisitando uma decisão anterior de só
  corrigir o texto do banner, não o comportamento): implementar o bloqueio
  real de consentimento, por mais que isso perca alguns dados de
  visitantes que fecham a aba antes de aceitar.
- **Corrigido**: novo `src/lib/cookie-consent.ts` (lê/escreve a mesma chave
  `localStorage["cookie-consent"]` que o `CookieBanner.tsx` já usava, mais
  um evento customizado para refletir o aceite na mesma aba sem recarregar
  a página — o evento nativo `storage` só dispara em *outras* abas) e novo
  `src/components/ConsentGate.tsx` (client component que só renderiza seus
  filhos depois do consentimento, `false` no servidor/SSR). Os 3 blocos de
  `<Script>` de analytics em `src/app/[locale]/layout.tsx` (GA4, Meta
  Pixel, LinkedIn Insight) agora ficam dentro de um único `<ConsentGate>`.
  `src/components/Analytics.tsx` (telemetria própria, em banco próprio, não
  um rastreador de terceiros) **não foi alterado** — fora do escopo da
  decisão, que foi especificamente sobre GA4/Meta Pixel/LinkedIn.
- Corrigido de quebra, no mesmo arquivo: dois `eslint-disable-next-line
  @next/next/no-img-element` que estavam posicionados antes do `<noscript>`
  em vez de antes do `<img>` (não suprimiam o warning pretendido).
- **Verificado**: `tsc --noEmit`, `eslint` e `next build` limpos. Rodado um
  servidor local de produção e automatizado via Playwright (temporário,
  `--no-save`): confirmado que (1) numa visita nova, nenhum `<script src>`
  do GA4/`window.gtag`/`window.fbq` existe antes do clique; (2) clicar
  "Entendi" carrega o GA4 imediatamente, na mesma aba, sem recarregar a
  página; (3) um visitante que já aceitou antes (`localStorage` já
  presente) continua vendo os scripts carregarem normalmente desde o
  início da visita.

## `7abd873` — Auditoria de CRO focada em geração de leads: WhatsApp direto e notificação de novo lead por e-mail (3.75.1 → 3.76.0)

- **Decisão explícita do usuário**: focar a auditoria de CRO/growth em
  geração de leads (contato + diagnóstico de liderança).
- **Achado 1**: o único canal de contato de baixa fricção do site
  (`wa.me` com o número de `site_config.whatsapp`) só aparece na
  `SocialSidebar` — uma faixa fixa lateral **oculta abaixo de 768px**
  (`@media (max-width: 768px) { display: none }`). Ou seja, em celular —
  a maioria do tráfego no Brasil — a página `/contato` e as páginas de
  `/servicos/[slug]` só ofereciam o formulário multi-campo, sem nenhuma
  opção de "falar agora" de um toque só.
  **Corrigido**: novo `src/components/WhatsAppContactCta.tsx`, visível em
  qualquer tela, usado em `/contato` (acima do formulário) e em
  `/servicos/[slug]` (no mesmo card lateral do formulário, com o nome do
  serviço já preenchido na mensagem). Chaves de tradução novas em
  `messages/pt.json`/`en.json` (`contact.whatsappCta/whatsappHint/
  whatsappButton/whatsappPrefill`).
- **Achado 2**: nenhum dos 3 formulários de geração de lead
  (`/api/contact`, `/api/resources/[id]/download` quando `lead_required`,
  `/api/tools/leadership-assessment`) notificava ninguém — o lead só
  aparecia em `/admin/leads` para quem fosse checar manualmente. Velocidade
  de resposta a um lead é um dos fatores de conversão mais estabelecidos em
  CRO, e aqui dependia inteiramente de alguém lembrar de checar o painel.
  **Corrigido**: as 3 rotas agora chamam `sendAdminNotification()`
  (`src/lib/email.ts`, já usado em `password-reset-request`) para
  `site_config.contact_email`, via `after()` (não bloqueia a resposta ao
  visitante), com link direto para `/admin/leads`.
- **Achado 3, registrado mas não corrigido**: `messages/pt.json`/`en.json`
  têm as chaves `contact.scheduleTitle`/`scheduleSubtitle` ("Ou agende
  diretamente" / "Sessão gratuita de 30 minutos") que **não são usadas em
  nenhum lugar do código** — sugerindo que havia um CTA de agendamento
  direto (tipo Calendly) planejado para `/contato` que nunca foi construído
  ou foi removido sem limpar a tradução. Não implementado nesta rodada por
  depender de uma ferramenta de agendamento real do usuário (link do
  Calendly ou similar) — fica como pergunta em aberto.
- **Verificado**: `tsc --noEmit`, `eslint` (mesmos warnings pré-existentes
  de `as any`, nenhum novo) e `next build` limpos. Confirmado ao vivo, num
  servidor local de produção, que o link `wa.me` em `/contato` e em
  `/servicos/consultoria-estrategica` usa o número real configurado e a
  mensagem pré-preenchida (com o nome do serviço, no caso da página de
  serviço) vem corretamente codificada na URL. O envio de e-mail de
  notificação em si **não** foi disparado de verdade na verificação (usa a
  mesma função já validada em produção para o reset de senha; disparar de
  verdade mandaria um e-mail real e gravaria um lead real no banco).

## `78d42e3` — Remove as chaves de tradução órfãs do CTA de agendamento (3.76.0 → 3.76.1)

- Decisão explícita do usuário: sem link de agendamento (Calendly ou
  similar) real hoje, então as chaves órfãs `contact.scheduleTitle`/
  `scheduleSubtitle` (achado da rodada anterior) foram removidas de
  `messages/pt.json` e `messages/en.json` em vez de implementadas.
  Verificado: JSON válido, `tsc --noEmit` e `next build` limpos.

## `01b43c3` — Validação manual do Rich Results Test (3.76.1 → 3.76.2)

- Sem API pública estável para automatizar a ferramenta Rich Results Test
  do Google, a validação foi feita manualmente: JSON-LD da home
  (`https://grupofestina.com.br/pt`) e de um artigo de opinião (Mea
  Sententia) buscado ao vivo e conferido campo a campo contra os
  requisitos documentados do Google.
- **Home**: `Organization` e `WebSite`+`SearchAction` válidos (Sitelinks
  Search Box corretamente formatado). `FAQPage` sintaticamente válido, mas
  o Google restringiu (ago/2023) a elegibilidade visual do rich result de
  FAQ a sites institucionais de governo/saúde — o markup é inofensivo mas
  não deve gerar o snippet visual de FAQ nos resultados de busca para um
  site de consultoria como este.
- **Achado real, corrigido**: no JSON-LD de `OpinionNewsArticle`/
  `NewsArticle` (`src/app/[locale]/(public)/conteudo/[segment]/categoria/
  [category]/[slug]/page.tsx`), `publisher.logo.url` apontava para
  `{siteUrl}/favicon.ico` — essa rota na verdade retorna uma página HTML
  (`Content-Type: text/html`), não uma imagem, então o Google não
  conseguia buscar um logo válido ali (mínimo de 60px de altura exigido
  para rich results). Trocado para usar `site_config.logo_url` (o mesmo
  logo real já usado no `Organization` da home), com o favicon como
  fallback só se o campo estiver vazio.
- Verificado: `tsc --noEmit`, `eslint` (mesmo warning pré-existente de
  `as any`, nenhum novo) e `next build` limpos.
