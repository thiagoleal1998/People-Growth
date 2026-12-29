# Checklist de Validação — Auditoria Técnica Grupo Festina

Validação feita a cada lote de mudanças, antes de cada commit.

## Automatizado (rodado em todos os 3 lotes)

- [x] `tsc --noEmit -p tsconfig.json` — zero erros nos três lotes.
- [x] `eslint` nos arquivos tocados — zero erros novos; só avisos
      pré-existentes (`<img>` sem `next/image`, diretivas
      `eslint-disable` não usadas) que já existiam antes desta auditoria.
- [x] `next build` (produção, via
      `node ./node_modules/next/dist/bin/next build` — necessário no
      Windows porque o caminho do repositório tem `&`, que quebra a
      resolução do shim do `next`/`eslint` pelo `npm run build`) —
      `✓ Compiled successfully` nos três lotes.

## Manual

- [x] **Dependências**: confirmado que só `package-lock.json` mudou
      (`package.json` intacto) — a atualização ficou dentro dos ranges
      semver já declarados, sem bump de major.
- [x] **`npm audit --production`** rodado antes e depois: 16
      vulnerabilidades (3 moderate, 13 high) → 12 (1 moderate, 11 high),
      todas as 12 restantes confirmadas como parte exclusiva da cadeia
      `cheerio`/`domutils`/`htmlparser2`/`css-what` (e, por tabela,
      `html-to-text`/`@react-email/render`/`resend`), que só se resolve
      com `npm audit fix --force` — deixado fora desta rodada por decisão
      explícita.
- [x] **Canonical/hreflang**: servidor de produção local
      (`next start`) + `curl` no HTML renderizado:
  - `/pt` → canonical `.../pt`, hreflang `pt`→`.../pt`, `en`→`.../en`,
    `x-default`→`.../pt`.
  - `/pt/sobre` → canonical `.../pt/sobre`, hreflang `en`→`.../en/about`
    (confirma que resolve o segmento real em inglês, não um `/en/sobre`
    inventado), `x-default`→`.../pt/sobre`.
  - `/en/about` → canonical `.../en/about`.
- [x] **Servidor de teste encerrado** após a verificação (processo na
      porta usada finalizado).

## Não executado nesta rodada (falta de acesso/ferramenta neste ambiente)

- [ ] Medição real de Core Web Vitals (LCP/INP/CLS) via PageSpeed
      Insights/CrUX — o lazy-load dos embeds de YouTube deve ajudar o
      LCP da home, mas o ganho não foi medido numericamente.
- [ ] Teste do upload de SVG malicioso de ponta a ponta (gerar um SVG com
      `<script>`, subir pelo painel, confirmar que o sanitizador removeu
      o script e que o arquivo salvo é inofensivo quando aberto direto
      pela URL pública do Storage) — a lógica foi revisada linha a linha
      mas não exercida com um arquivo real neste ambiente.
- [ ] Validação do Google Rich Results Test para o novo JSON-LD
      `WebSite`/`SearchAction` e para o `OpinionNewsArticle` corrigido —
      recomendado rodar depois do deploy, com a URL de produção real.
- [ ] Reindexação/novo crawl do Search Console depois do deploy (enviar o
      sitemap atualizado manualmente, já que ele agora tem URLs e datas
      diferentes das que o Google já indexou).
