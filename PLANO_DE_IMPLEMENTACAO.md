# Plano de Implementação — Auditoria Técnica Grupo Festina

Fases conforme a metodologia pedida: diagnóstico → priorização →
implementação incremental → validação → documentação. Prioridade P0
(crítico/rápido e seguro) a P3 (precisa de proposta/aprovação separada).

## Fase 1 — Diagnóstico

Feito via dois agentes de investigação paralelos (sem alterar código):
um cobrindo os 10 problemas de SEO pré-identificados + structured
data + hreflang; outro cobrindo segurança (SSRF, headers, upload,
rate-limit, redirects, `npm audit`) + performance (lazy-load,
`next/image`, fontes). Resultado consolidado em
`AUDITORIA_TECNICA_FESTINA.md`.

## Fase 2 — Priorização e decisões do usuário

Três pontos exigiam uma decisão que só o dono do produto podia tomar
(risco de regressão real, sem forma de testar visualmente):

1. **Dependências vulneráveis** — atualizar tudo agora (risco: quebrar o
   scraper de futebol que usa `cheerio`) vs. só as de baixo risco agora.
   → Decisão: só as de baixo risco agora; cadeia do `cheerio` fica para
   tarefa separada e testada isoladamente.
2. **Menu de categorias embaralhado a cada request** — era intencional
   (variedade) ou um bug? → Decisão: deveria ser consistente.
3. **Título da home + H1 duplicado/reorganização da home** — corrigir só
   o título agora, ou já atacar o H1 duplo e a reorganização da home? →
   Decisão: só o título agora; H1/reorganização exige proposta separada
   antes de qualquer mudança (regra do próprio briefing: mudança
   estrutural na home precisa de aprovação prévia).

## Fase 3 — Implementação (concluída nesta rodada)

**P0 — correções seguras, sem risco de regressão visível:**
- Atualização de dependências de baixo risco (`npm audit fix`).
- Menu de categorias determinístico por dia.
- Título/descrição reais da home em `site_config`.
- Sanitização de upload de SVG/GIF.
- Reescrita do sitemap (URLs por locale, rotas dinâmicas faltantes).
- Correção do schema.org do artigo (`OpinionNewsArticle`, `dateModified`).
- Lazy-load dos 3 embeds de YouTube da home (`VideoFacade`).
- `canonical`/`hreflang` em todas as páginas públicas (`src/lib/seo-url.ts`).
- Schema `WebSite` + `SearchAction` no layout raiz.

**P1 — auditado, nenhuma correção necessária:**
- Headers de segurança HTTP (já adequados, de uma rodada anterior).
- Cobertura de rate-limiting nas rotas públicas de escrita.
- Vetores de open redirect (`/api/short-link`, `src/proxy.ts`).

**P2/P3 — fora do escopo desta rodada, ver `ROADMAP_MELHORIAS.md`:**
- Content-Security-Policy (precisa de rollout em modo `Report-Only` e
  teste visual, que este ambiente não permite fazer com segurança).
- Upgrade do `cheerio` (tarefa separada, testada contra o scraper).
- H1 duplo / reorganização da home (precisa de proposta e aprovação
  explícita, por regra do próprio briefing).
- AEO/GEO mais a fundo, E-E-A-T, CRO, módulo "Festina SEO Intelligence"
  (este último precisa de proposta técnica e de esforço antes de
  desenvolver, por regra do próprio briefing), acessibilidade WCAG 2.2 AA,
  observância/LGPD, auditoria de analytics.

## Fase 4 — Validação (feita a cada lote, não só no final)

Cada lote de mudanças foi validado antes do commit:
1. `tsc --noEmit` — zero erros em todos os lotes.
2. `eslint` nos arquivos tocados — zero erros novos (só avisos
   pré-existentes de `<img>`/diretivas `eslint-disable` não usadas).
3. `next build` (produção) — `✓ Compiled successfully` em todos os lotes.
4. Verificação manual via `curl` no HTML renderizado por um servidor de
   produção local, para `canonical`/`hreflang` (home, `/sobre`, `/en/about`)
   — confirmado que pt/en/x-default saem corretos, inclusive o segmento
   real em inglês (`/about`, não um `/en/sobre` inventado).

Ver `CHECKLIST_VALIDACAO.md` para o detalhe por item.

## Fase 5 — Documentação (este conjunto de arquivos)

`AUDITORIA_TECNICA_FESTINA.md`, `PLANO_DE_IMPLEMENTACAO.md` (este arquivo),
`CHANGELOG_OTIMIZACOES.md`, `CHECKLIST_VALIDACAO.md` e
`ROADMAP_MELHORIAS.md`.
