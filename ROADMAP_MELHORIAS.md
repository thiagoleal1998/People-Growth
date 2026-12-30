# Roadmap de Melhorias — Auditoria Técnica Grupo Festina

Itens identificados na auditoria mas **não implementados nesta rodada**,
por exigirem aprovação explícita, uma tarefa isolada e testada, ou acesso
a uma ferramenta/ambiente que este não tem. Nenhum destes é urgente a
ponto de bloquear o que já foi corrigido.

## Decididos pelo usuário e implementados nesta rodada

- **Content-Security-Policy**: implementado em modo `Report-Only` (não
  bloqueia nada) — ver `CHANGELOG_OTIMIZACOES.md`. Falta, como próximo
  passo pós-deploy: observar os relatórios reais em produção (Vercel
  Function Logs) por um tempo antes de promover para uma política
  bloqueante com as diretivas calibradas pelos dados reais.
- **H1 duplicado da home**: corrigido — tagline de marketing virou H2,
  artigo em destaque é o H1 único.
- **Upgrade da cadeia do `cheerio`**: tentado e testado ao vivo contra o
  scraper real. Resultado: só a parte do `parse5` dava para corrigir sem
  quebrar nada (via `overrides`, `npm audit` 12 → 9). A parte de
  `domutils`/`htmlparser2`/`css-what` **quebra de verdade** o scraper
  (`TypeError: b.isTag is not a function`, confirmado ao vivo) porque o
  `cheerio@1.2.0` (já a versão mais recente) ainda declara
  `domutils: ^3.2.2` como sua própria dependência — essas 9
  vulnerabilidades restantes ficam bloqueadas até o `cheerio` publicar
  uma versão nova que bumpe isso por conta própria. Não é algo que dá
  para forçar com segurança agora; revisitar quando houver um release
  novo do `cheerio`.

- **Módulo "Festina SEO Intelligence" — Fases 1, 2 e 3**: implementado e
  **em produção, funcionando de ponta a ponta** — ver
  `CHANGELOG_OTIMIZACOES.md`. Migrações `118`/`119` rodadas pelo usuário e
  confirmadas (inserção real testada com `trigger_type` e os 5 tipos de
  problema novos). Rodado um ciclo completo real contra produção
  (208 páginas, 108 problemas, incluindo a comparação real do Search
  Console) pelo caminho exato que a varredura agendada usa — a execução
  ficou salva no histórico, e o alerta de severidade alta disparou de
  verdade para os admins (achado real: `--site-muted` sobre
  `--site-surface-alt`, ver abaixo). A parte de "páginas indexadas no
  Google vs. apenas no sitemap" (Fase 3) não foi implementada —
  precisaria da API de Index Coverage/URL Inspection do Search Console
  (cota por URL, investigação à parte), como a proposta já sinalizava
  como incerto. **Os 108 problemas encontrados foram corrigidos** (rodada
  seguinte, ver `CHANGELOG_OTIMIZACOES.md` 3.73.0 → 3.74.0) e o módulo
  ganhou exportação do diagnóstico em Word com pré-visualização, no mesmo
  padrão do export de Relatórios.

## Auditorias do escopo original do briefing (concluídas — título desatualizado, mantido por histórico)

- **AEO/GEO mais a fundo**: além do `WebSite`/`SearchAction` e do
  `FAQPage` já existentes, `llms.txt` continua fora do escopo (ver seção
  de acessibilidade/contraste abaixo) nem outros sinais de "Generative
  Engine Optimization" foram avaliados.
- **E-E-A-T / governança editorial**: avaliado nesta rodada — ver seção
  de acessibilidade/contraste abaixo (schema já completo, gap é de dados
  de 4 colunistas, não de código).
- **Dados estruturados adicionais**: `Person`/`ProfilePage` em
  `/sobre/[slug]` e `BreadcrumbList` em artigo/categoria — **implementados**
  (commit `f31b079`). `ProfilePage` em `/conteudo/colunista/[slug]` e
  `BreadcrumbList` em `/servicos/[slug]`/`/portfolio/[slug]` —
  **implementados** nesta rodada. Ainda sem `BreadcrumbList`: demais
  páginas internas com hierarquia (ex. `/conteudo/categoria/[slug]` já
  tem, mas `/curriculo`, `/na-midia` etc. são páginas de nível único, sem
  necessidade real de breadcrumb).
- **Acessibilidade (WCAG 2.2 AA)**: auditados os elementos ícone-only
  (botões/links cujo único conteúdo é um ícone, sem texto) em todo o site
  público (`(public)/`, `cartao/[slug]`, `components/`) — **nenhum
  problema encontrado**: todos já tinham `aria-label`/`title`/texto
  visível. **Rótulos de formulário** (auditados e corrigidos nesta
  rodada): `ContactForm`/`ErrorReportButton`/`LeadershipAssessmentTool`
  tinham `<label>` sem `htmlFor`/`id`; `CommentForm`/`NewsletterForm`/
  `ResourceDownloadButton`/`SiteSearchBar` tinham só `placeholder`, sem
  nome acessível — todos corrigidos (`useId`/`htmlFor`/`aria-label`,
  zero mudança visual). **Hierarquia de headings** (auditada): `/esportes`
  tinha H1 duplicado (título da aba + "Esportes") em todas as 5 abas —
  **corrigido** nesta rodada. A home também tem dois H1 (artigo em
  destaque + hero de marketing) — ver "H1 duplicado e reorganização da
  home" acima, fica pendente de aprovação por ser a própria home. Os saltos
  de H1 para H3 nos títulos de card (rodapé, corpo do artigo, página do
  colunista e os 3 hubs de sub-marca) — **corrigidos** (ver
  `CHANGELOG_OTIMIZACOES.md` 3.73.0 → 3.74.0). Achado paralelo nessa
  investigação: 13 dos 48 artigos publicados usavam `###` em vez de `##`
  no corpo (confirmado direto no banco, é padrão de autoria, não bug do
  `markdown-lite.ts`), zerando a lista de "capítulos" desses artigos.
  **Corrigido, por decisão explícita do usuário**: os `###` promovidos
  para `##` nos 13 artigos (2 deles afetando `content_pt` e `content_en`),
  restaurando os capítulos — confirmado ao vivo em produção; ver
  `CHANGELOG_OTIMIZACOES.md` 3.74.0 → 3.74.1. **Navegação por teclado**
  (auditada e corrigida nesta rodada): faltava skip-to-content (agora
  existe); 5 campos perdiam o anel de foco por `outline:none` sem
  substituto (corrigido); o lightbox de imagem do artigo só abria com
  mouse, `<img>` cru nunca focável (corrigido — `markdown-lite.ts` agora
  emite `tabindex`/`role="button"`, `useImageLightbox` ganhou handler de
  teclado); `ImageLightbox`/`ZoomableAvatar`/`ErrorReportButton` não
  tinham `role="dialog"`, Escape, nem gestão de foco ao abrir/fechar
  (corrigido nos três). Com isso, a auditoria de acessibilidade do site
  público que não dependia de aprovação está completa — o que resta
  (H1 duplicado da home, headings H1→H3 nas listagens, auditoria de
  teclado/foco do admin e autor) está listado acima/abaixo conforme o
  caso.
- **Contraste de cores**: calculado (fórmula oficial do WCAG, não
  "no olho") para todas as cores de texto do design system
  (`--site-text/-text-secondary/-muted/-faint`) contra seus fundos
  (`--site-bg/-surface-alt/-card`), claro e escuro, mais as cores de marca
  (azul `#315E9C`, dourado `#C89A4A`) usadas como cor de texto:
  - `--site-faint` falhava até o piso de 3:1 (texto grande/elementos de
    UI) no modo claro — 2.56:1 sobre `--site-bg`, 2.32:1 sobre
    `--site-surface-alt`. **Corrigido**: escurecido de `#94a3b8` para
    `#818ea0` (só no modo claro — o escuro já passava), chegando a
    ~3.3:1/~3.0:1. Isso ainda é só o piso de "texto grande/não-texto", não
    os 4.5:1 de texto normal — qualquer uso de `--site-faint` em texto
    pequeno com conteúdo informativo real (não legenda/data/decoração)
    precisaria ser promovido para `--site-muted` para cumprir 4.5:1 de
    verdade; isso exigiria revisar as ~92 ocorrências uma a uma (tamanho
    de fonte e função de cada uma), não foi feito nesta rodada.
  - `--site-muted` sobre `--site-surface-alt` no modo claro ficava em
    4.31:1 — levemente abaixo dos 4.5:1 (este era exatamente o achado que
    a checagem automática de contraste do módulo Festina SEO Intelligence
    reportava a cada varredura). **Corrigido**: `#64748b` → `#5f6e84`
    (~5.19:1 sobre branco / ~4.69:1 sobre `--site-surface-alt`, ambos acima
    do piso); ver `CHANGELOG_OTIMIZACOES.md` 3.73.0 → 3.74.0.
  - Azul de marca (`#315E9C`) como cor de texto: 6.54:1 sobre branco (ok),
    mas só 2.66–2.93:1 sobre os fundos escuros usados nos heróis/seções
    com gradiente (`#0d1b2a`/`#0b0f17`) — **se houver algum texto/link
    azul direto sobre esses fundos escuros, falha**. Das 73 ocorrências de
    `color: "#315E9C"` (`src/components`+`src/app`), classificadas nesta
    rodada: a grande maioria é texto normal sobre cards claros (ok) ou
    `backgroundColor` de botão (par errado, não se aplica). **Achado real
    e corrigido**: o badge de categoria (fundo translúcido na cor da
    categoria + texto na própria cor) aparecia sobre fundos escuros em 5
    lugares (hero do artigo, hero de categoria, thumbnails de fallback) —
    e ao investigar a correção óbvia (texto branco fixo), descobriu-se que
    **11 das 20 categorias reais falham contraste de branco sobre a
    própria cor** (amarelo 1.75:1, verde 2.05:1, dourado 2.57:1), um
    problema bem maior que só o azul. Corrigido com um helper
    (`src/lib/color-contrast.ts`) que escolhe branco ou `#0d1b2a` conforme
    o maior contraste contra a cor real da categoria — ver
    `CHANGELOG_OTIMIZACOES.md` 3.74.1 → 3.74.2.
- **LGPD/privacidade**: confirmado — GA4, Meta Pixel e LinkedIn Insight
  carregavam em `src/app/[locale]/layout.tsx` assim que configurados em
  `site_config`, sem nenhuma checagem de consentimento. O texto do banner/
  política de cookies foi corrigido primeiro (commit `168d291`). **Depois,
  por decisão explícita do usuário, o comportamento também foi corrigido**:
  os 3 scripts (GA4/Meta Pixel/LinkedIn) agora só carregam depois do
  clique em "Entendi" (`src/lib/cookie-consent.ts` +
  `src/components/ConsentGate.tsx`) — ver `CHANGELOG_OTIMIZACOES.md`
  3.75.0 → 3.75.1. A telemetria própria do site (`Analytics.tsx`, em banco
  próprio) não foi gateada — ficou fora do escopo da decisão.
- **Auditoria de analytics/eventos**: feita — GA4/Meta Pixel/LinkedIn
  Insight só disparavam `PageView`, nenhum evento de conversão. **Corrigido**:
  os 4 pontos reais de captação de lead (`ContactForm`, `NewsletterForm`,
  `ResourceDownloadButton` com `leadRequired`, `LeadershipAssessmentTool`)
  agora disparam um evento GA4 + Meta Pixel próprio via novo
  `src/lib/analytics-events.ts`; ver `CHANGELOG_OTIMIZACOES.md` 3.74.2 →
  3.75.0. LinkedIn Insight (`lintrk`) ficou de fora de propósito — precisa
  de um `conversion_id` do LinkedIn Campaign Manager que ainda não existe.
  Próximo passo (ação do usuário, não técnica): marcar `contact_form` /
  `newsletter_signup` / `resource_download` / `leadership_assessment` como
  "Eventos principais" (key events) no GA4 e criar os eventos
  correspondentes em Gerenciador de Eventos do Meta, para que apareçam
  como conversões otimizáveis nas campanhas.
- **CRO/growth (funil, CTAs)**: usuário escolheu focar em geração de leads
  (contato + diagnóstico de liderança). **Corrigido**: CTA direto de
  WhatsApp (sem depender da `SocialSidebar`, oculta no mobile) em
  `/contato` e `/servicos/[slug]`; notificação por e-mail de novo lead nas
  3 rotas de captação (`/api/contact`, download de recurso com
  `lead_required`, diagnóstico de liderança) — antes nenhuma delas
  avisava ninguém, só ficava esperando alguém checar `/admin/leads`. Ver
  `CHANGELOG_OTIMIZACOES.md` 3.75.1 → 3.76.0. **Decidido pelo usuário**:
  sem link de agendamento real hoje — as chaves órfãs `contact.
  scheduleTitle`/`scheduleSubtitle` ("Ou agende diretamente") foram
  removidas em vez de viradas num CTA (3.76.0 → 3.76.1). Se no futuro
  surgir uma ferramenta de agendamento (Calendly ou similar), dá pra
  adicionar um CTA de verdade em `/contato` nesse momento.
- **Core Web Vitals**: medido com Lighthouse local contra produção real
  (sem throttling artificial, que distorcia os números no ambiente
  sandbox) — home: LCP 3.9s, CLS 0, TBT 20ms; artigo: LCP 2.2s, CLS 0,
  TBT 0ms (ambos excelentes em CLS/TBT, LCP da home na faixa "precisa
  melhorar"). **Achado e corrigido**: a imagem do "Destaque especial" da
  home não tinha `fetchpriority="high"` — ver `CHANGELOG_OTIMIZACOES.md`
  3.74.1 → 3.74.2. ~~**Bloqueado**: confirmar o número real de produção
  (CrUX/campo, não lab) via PageSpeed Insights — sem API key própria.~~
  **Feito** — Gustavo forneceu uma API key própria; integrada ao Festina
  SEO Intelligence (`src/lib/pagespeed-insights.ts`), que agora mede
  Core Web Vitals reais (CrUX) da home PT/EN em toda varredura. Ver
  changelog "Integra o Google PageSpeed Insights ao Festina SEO
  Intelligence". `PAGESPEED_INSIGHTS_API_KEY` também cadastrada direto
  via API da Vercel (Production + Preview) — vale a partir do próximo
  deploy.
- **E-E-A-T dos perfis de colunista**: o schema `Person` já inclui
  `sameAs` (LinkedIn/Instagram/site), `jobTitle`, `worksFor`, `email`,
  `image` — nada faltava no código. Lacuna real é de dados: 4 dos 17
  colunistas ativos não têm nenhum link social cadastrado e 1 não tem
  bio — gap editorial (preencher em admin → Colunistas), não técnico.
- **Canonical da home (`/` vs. `/pt`/`/en`)**: investigado via Search
  Console URL Inspection API — Google marca `/pt` e `/en` como
  "Duplicate without user-selected canonical", preferindo a raiz `/`
  (que apenas 307-redireciona para o idioma padrão) como canonical. O
  site já faz tudo certo (canonical/hreflang próprios corretos, sitemap
  nunca lista a raiz) — é o Google não tratar um redirect 307 como sinal
  forte de canonicalização. Trocar para 308 corrigiria o sinal, mas
  faria o navegador cachear o redirect de idioma permanentemente,
  prendendo um visitante no idioma errado em visitas futuras — um
  problema pior que o verdict atual, que é "NEUTRAL" e não bloqueia
  indexação. Decisão: não mexer, comportamento esperado.
- **`llms.txt`**: continua não implementado — nenhum padrão estabelecido
  entre provedores de IA ainda (nem OpenAI, Anthropic ou Google
  endossam um formato comum hoje), então o retorno é incerto para o
  esforço; mantido fora do escopo até haver um padrão real.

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
  mudaram em relação ao que já está indexado). **Bloqueado**: a conta de
  serviço configurada no Search Console é somente leitura.
- ~~Rodar o Google Rich Results Test na home (`WebSite`/`SearchAction`) e
  em um artigo de opinião (`OpinionNewsArticle`).~~ **Feito** — sem API
  pública estável para a ferramenta, validado manualmente campo a campo
  contra os requisitos do Google. `Organization`/`WebSite`+`SearchAction`
  ok; `FAQPage` sintaticamente válido mas sem elegibilidade visual de rich
  result (Google restringe a sites de governo/saúde desde ago/2023, não
  corrigível do nosso lado). Achado real corrigido: `publisher.logo` do
  JSON-LD de artigo apontava para `/favicon.ico`, que retorna HTML, não
  imagem — trocado para `site_config.logo_url` real. Ver changelog
  "Validação manual do Rich Results Test".
- Medir Core Web Vitals antes/depois do lazy-load dos embeds de YouTube
  da home. Coberto pelos números de Lighthouse já medidos nesta auditoria
  (o lazy-load via `VideoFacade` já é o "depois"); não há uma medição
  isolada de "antes" retroativa a fazer agora.
