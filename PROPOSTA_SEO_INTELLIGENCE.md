# Proposta técnica — Módulo "Festina SEO Intelligence"

## Nota sobre escopo

O briefing original da auditoria (pasted numa sessão anterior a esta,
hoje fora do meu contexto) mencionava este módulo pelo nome, mas o texto
literal com a especificação detalhada não está mais disponível para mim
agora. Esta proposta define o escopo a partir de três coisas concretas:
o que esse nome sugere ("inteligência de SEO" — monitoramento + alerta,
não só mais um relatório), o que a auditoria técnica desta rodada
encontrou como gaps recorrentes (canonical/hreflang, dados estruturados,
contraste, headings, performance), e o que já existe hoje no admin
(`/admin/documentos/relatorios` já tem um resumo básico do Search
Console — cliques, impressões, CTR, posição média — mas é só números de
tráfego, não um diagnóstico de saúde do site). Se o escopo real que você
tinha em mente é diferente, me diga o que ajustar antes de aprovar.

## Objetivo

Um painel dentro do admin que, periodicamente, varre o próprio site
público e aponta problemas de SEO técnico/estrutural — não métricas de
tráfego (isso já existe), mas **saúde técnica**: o que um crawler ou um
validador de schema encontraria de errado, antes que o Google encontre.

## Funcionalidades propostas, em fases

### Fase 1 (MVP)

- **Checklist de canonical/hreflang**: para uma amostra de URLs (ou
  todas, se o volume for baixo o suficiente), confirma que
  `alternates.canonical`/`languages` existem e resolvem para uma URL
  real (não 404). Reaproveita `src/lib/seo-url.ts`, já criado nesta
  auditoria.
- **Validação de dados estruturados**: para cada tipo de página
  (artigo, categoria, perfil de colunista, serviço, portfólio), confirma
  que o JSON-LD esperado está presente e é JSON válido. Não substitui o
  Rich Results Test do Google (que valida contra o schema.org de
  verdade) — é só uma checagem de presença/sintaxe, rodando sempre, sem
  precisar abrir o validador do Google manualmente a cada publicação.
- **Links quebrados internos**: varre `sitemap.ts` e segue cada link,
  reporta qualquer coisa que não seja 200.
- **Página de resultado no admin**: uma aba nova (`/admin/seo-
  intelligence` ou dentro de Relatórios) listando os problemas
  encontrados na última varredura, com severidade e link direto para a
  página afetada.

Esforço estimado: **3 a 5 dias** de desenvolvimento (um crawler simples
interno + a UI de listagem), rodando sob demanda (botão "Rodar
verificação agora") para começar — sem agendamento automático ainda.

### Fase 2

- **Agendamento automático** (ex. 1x por semana, via rota + cron do
  Vercel) com histórico de varreduras — permite ver se um problema é
  novo ou recorrente, e quando foi corrigido.
- **Contraste de cores automatizado**: a mesma fórmula WCAG usada nesta
  auditoria (`luminância relativa`), rodando contra as cores do design
  system a cada varredura — pega regressão se alguém mudar uma variável
  CSS no futuro sem perceber que ficou abaixo do contraste mínimo.
- **Hierarquia de headings**: checa H1 único e ausência de saltos de
  nível nas páginas mais acessadas (reaproveitando a lógica do fork de
  auditoria desta sessão, agora automatizada em vez de manual).

Esforço estimado: **mais 4 a 6 dias**.

### Fase 3 (mais incerta — depende de cotas/custo de API externa)

- **Integração mais profunda com o Search Console** (já parcialmente
  integrado via `src/lib/search-console.ts`): páginas com queda de
  posição/CTR, páginas indexadas vs. no sitemap mas não indexadas.
- **Alertas** (e-mail ou notificação no admin) quando a varredura
  encontra um problema novo de severidade alta.

Esforço estimado: **variável**, depende de quanto da API do Search
Console (cotas, autenticação já existente) suporta sem custo adicional —
precisaria de uma investigação técnica à parte antes de estimar.

## Arquitetura técnica (Fase 1)

- Migração nova: tabela `seo_intelligence_runs` (varredura: data, status)
  e `seo_intelligence_issues` (achados: página, tipo, severidade,
  descrição, resolvido_em).
- Rota `src/app/api/admin/seo-intelligence/run/route.ts` — dispara a
  varredura (`fetch` nas próprias páginas públicas + checagem de
  canonical/hreflang/JSON-LD), só acessível a admin.
- Nova página `src/app/admin/(dashboard)/seo-intelligence/page.tsx`
  listando os achados da última varredura, com `SectionCard`/`Card` do
  kit de UI existente (`src/components/admin/ui.tsx`), mesmo padrão
  visual do resto do admin.

## Riscos / pontos de atenção

- Uma varredura que bate em todas as páginas do site consome tempo de
  execução (potencialmente minutos, dependendo do volume de artigos) —
  na Vercel, rotas de API têm limite de duração; a Fase 1 deve rodar sob
  demanda e, se o site crescer muito, pode precisar virar uma Vercel
  Cron Function com timeout maior, ou processar em lotes.
- Nenhum dado novo é exposto publicamente — tudo fica atrás do
  `createClient()`/RLS de admin, igual ao resto do painel.

## Recomendação

Começar pela Fase 1 isolada (MVP, ~3-5 dias), validar se o formato do
relatório é útil na prática, só então decidir se vale a pena investir
nas Fases 2/3. Aguardando sua aprovação para abrir essa Fase 1 como
tarefa de desenvolvimento.
