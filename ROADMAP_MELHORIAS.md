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

- **Módulo "Festina SEO Intelligence" — Fase 1 (MVP)**: implementada —
  ver `CHANGELOG_OTIMIZACOES.md`. **Pendente de ação manual**: a migração
  `118_seo_intelligence.sql` ainda não foi rodada no SQL editor do
  Supabase. Até isso acontecer, a nova aba "Diagnóstico" (em
  Configurações → SEO, GEO & AEO) carrega normalmente mas mostra "nenhuma
  varredura rodou ainda" e o botão "Rodar verificação agora" retorna erro
  — o código tolera a ausência das tabelas sem quebrar a página, mas a
  funcionalidade só fica utilizável depois da migração rodar.

- **Módulo "Festina SEO Intelligence" — Fases 2 e 3**: implementadas —
  ver `CHANGELOG_OTIMIZACOES.md`. **Pendente de ação manual**: a migração
  `119_seo_intelligence_fase2.sql` ainda não foi rodada no SQL editor do
  Supabase (precisa rodar depois da 118, se ainda não tiver rodado). Até
  lá, o botão "Rodar verificação agora" e a varredura semanal automática
  vão falhar ao tentar gravar um `trigger_type`/tipo de problema novo que
  o banco ainda não aceita.
- **Achado real da checagem automática de contraste, ainda não
  corrigido**: `--site-muted` sobre `--site-surface-alt` no modo claro
  está em 4.31:1 (mínimo WCAG AA de 4.5:1 para texto normal) — não fazia
  parte do que foi medido/corrigido nesta auditoria (só `--site-faint`
  tinha sido verificado). Fica registrado para decisão futura.
- A parte de "páginas indexadas no Google vs. apenas no sitemap" (Fase 3)
  não foi implementada — precisaria da API de Index Coverage/URL
  Inspection do Search Console (cota por URL, investigação à parte), como
  a proposta já sinalizava como incerto.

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
  (commit `f31b079`). `ProfilePage` em `/conteudo/colunista/[slug]` e
  `BreadcrumbList` em `/servicos/[slug]`/`/portfolio/[slug]` —
  **implementados** nesta rodada. Ainda sem `BreadcrumbList`: demais
  páginas internas com hierarquia (ex. `/conteudo/categoria/[slug]` já
  tem, mas `/curriculo`, `/na-midia` etc. são páginas de nível único, sem
  necessidade real de breadcrumb).
- **CRO/growth**: nenhuma análise de funil, CTAs ou pontos de conversão
  foi feita.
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
  home" acima, fica pendente de aprovação por ser a própria home. ~10
  páginas de listagem pulam de H1 para H3 nos títulos de card (sem H2
  entre eles) — severidade baixa (é estrutura visual, não quebra leitura
  de fora para dentro), não corrigido ainda. **Navegação por teclado**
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
  - `--site-muted` sobre `--site-surface-alt` no modo claro fica em
    4.31:1 — levemente abaixo dos 4.5:1 (passa só para texto grande). Não
    alterado por ser uma diferença pequena e por já passar normalmente
    (4.76:1) sobre `--site-bg`/`--site-card`, que são os fundos mais
    comuns onde esse tom aparece.
  - Azul de marca (`#315E9C`) como cor de texto: 6.54:1 sobre branco (ok),
    mas só 2.66–2.93:1 sobre os fundos escuros usados nos heróis/seções
    com gradiente (`#0d1b2a`/`#0b0f17`) — **se houver algum texto/link
    azul direto sobre esses fundos escuros, falha**. Tem 73 ocorrências de
    `color: "#315E9C"` só em `src/components`+`src/app`; não foi viável
    classificar cada uma (qual fundo real está por trás) nesta rodada.
    Dourado (`#C89A4A`) está OK nos dois casos mais comuns (6.77:1 sobre
    o gradiente escuro do hero, 2.57:1 só falha se usado sobre branco
    puro, o que não parece ser o padrão observado).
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
