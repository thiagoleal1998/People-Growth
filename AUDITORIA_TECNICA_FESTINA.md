# Auditoria Técnica — Grupo Festina

Auditoria SEO/AEO/GEO/segurança/performance/UX do site público
(`grupofestina.com.br`), conduzida sobre o stack real do projeto: Next.js
16 (App Router), Supabase (Postgres + RLS), next-intl (pt/en), hospedagem
Vercel Pro. Metodologia: diagnóstico primeiro (sem alterar nada), depois
priorização, depois implementação incremental com validação (`tsc`,
`eslint`, `next build`, verificação manual via `curl`/navegador) a cada
lote.

Este documento registra o que foi **confirmado**, o que foi **corrigido**
e o que ficou **pendente** — ver `PLANO_DE_IMPLEMENTACAO.md` para as fases,
`CHANGELOG_OTIMIZACOES.md` para o detalhe de cada commit e
`ROADMAP_MELHORIAS.md` para o que ainda falta.

## 1. SEO técnico

| # | Item | Status | Detalhe |
|---|------|--------|---------|
| 1 | Título da home era literalmente "Festina" | **Corrigido** | `site_config.seo_meta_title_pt/en` tinha o valor literal `"Festina"` em produção (não vazio — era isso que o fallback do código nunca alcançava). Substituído por um título real nos dois idiomas; fallback do código também melhorado. |
| 2 | Sitemap com URLs em inglês erradas | **Corrigido** | `sitemap.ts` prefixava `/en` + o path em português na marra, em vez de usar o mapa de `routing.ts` — gerava ~12 URLs que davam 307/308 (ex.: `/en/sobre` → `/en/about`). Reescrito para resolver por `routing.ts`. |
| 3 | Sitemap sem `lastModified` real | **Corrigido parcialmente** | Artigos e posts institucionais já usavam datas reais; páginas estáticas sem tabela própria (ex. `/contato`) não têm uma data real para reportar — `lastModified` foi omitido nelas em vez de inventar "hoje" a cada build, que é o que a documentação do Google recomenda quando a data é desconhecida. |
| 4 | Rotas dinâmicas ausentes do sitemap | **Corrigido** | `/servicos/[slug]`, `/sobre/[slug]`, `/portfolio/[slug]` e `/conteudo/colunista/[slug]` não apareciam no sitemap. Adicionadas, com `lastModified` da própria tabela. |
| 5 | Nenhuma página tinha `canonical`/`hreflang` | **Corrigido** | Nenhuma das ~30 páginas públicas com `generateMetadata` definia `alternates.canonical`/`languages`. Criado `src/lib/seo-url.ts` (resolve URL por locale a partir do próprio `routing.ts`) e aplicado em todas elas, inclusive no layout raiz (fallback da home) e no cartão de visita digital (cujo canonical aponta para o perfil completo em `/sobre/[slug]`, evitando conteúdo duplicado). |
| 6 | Menu de categorias inconsistente | **Corrigido** | `CategoryNav.tsx` reembaralhava a ordem (e, se houvesse mais categorias elegíveis que o limite exibido, até a seleção) a cada carregamento de página via `Math.random()` — um visitante via ordens diferentes em cada F5. Trocado por um PRNG com seed pelo dia atual: a ordem fica estável o dia inteiro e muda uma vez por dia, preservando a variedade sem o "piscar". |
| 7 | `dateModified` do artigo antes de `datePublished` | **Corrigido** | `updated_at` captura a última edição antes da publicação e não é tocado depois — todo artigo recém-publicado mostrava `dateModified` anterior a `datePublished` no JSON-LD. Agora o `dateModified` é travado em `max(updated_at, datePublished)` no momento da renderização. |
| 8 | Artigo de opinião com schema `NewsArticle` | **Corrigido** | A verificação `article.format === "opiniao"` já existia (usada para escolher o logo da sub-marca) mas não era reaproveitada no JSON-LD — artigos da Mea Sententia emitiam `"@type": "NewsArticle"` como qualquer notícia. Agora emite `"OpinionNewsArticle"`. |
| 9 | Dependências com vulnerabilidades conhecidas | **Corrigido parcialmente** | `npm audit` apontava 16 vulnerabilidades (3 moderate, 13 high). `npm audit fix` (sem `--force`) resolveu axios, next, parse5, semver e ws — permanecem 12, todas na cadeia `cheerio`/`domutils`/`htmlparser2`/`css-what` (e, por tabela, `html-to-text` → `@react-email/render` → `resend`), que só se resolve com `--force` e uma downgrade de major do `cheerio` usado no scraper de futebol (`src/lib/sports.ts`). Deixado de propósito para uma tarefa separada, testada isoladamente. |
| 10 | Upload de SVG/GIF sem validar bytes reais | **Corrigido** | `uploadPublicImage()` pulava a conversão para SVG/GIF e confiava só no `Content-Type` declarado pelo navegador — um arquivo malicioso disfarçado de SVG, servido depois pela própria URL pública do Storage, executaria `<script>`/`onload=` se alguém abrisse o link direto (XSS armazenado). Agora: GIF é validado pelos bytes mágicos reais (`GIF87a`/`GIF89a`); SVG é sanitizado (remove `<script>`, `<foreignObject>`, atributos `on*=` e `href`/`xlink:href` com `javascript:`) antes de gravar. |

## 2. Internacionalização / hreflang

- `routing.ts` já define o mapa pt/en correto por rota — o problema nunca
  foi o mapa em si, era que nada no app (sitemap, metadata) o consultava.
  Resolvido junto com os itens 2 e 5 acima.
- Confirmado manualmente via `curl` no HTML renderizado: `/pt/sobre` →
  canonical `/pt/sobre`, hreflang `en` apontando para `/en/about` (o
  segmento real em inglês, não um `/en/sobre` inventado), `x-default` → pt.

## 3. Dados estruturados (schema.org)

- `Organization` e `FAQPage` já existiam no layout raiz — confirmados
  corretos (nome, logo, `sameAs`, descrição vindos de `site_config`).
- Adicionado `WebSite` com `potentialAction: SearchAction` apontando para
  `/buscar` — habilita a caixa de busca nos resultados do Google e dá a
  mecanismos de resposta de IA um alvo estruturado para a busca do site.
- Corrigidos os dois problemas do artigo (itens 7 e 8 acima).
- **Não auditado ainda**: `Person`/`ProfilePage` nos perfis de colunista,
  `BreadcrumbList` nas páginas de categoria/artigo — ver
  `ROADMAP_MELHORIAS.md`.

## 4. Performance

- Os 3 embeds de YouTube da home (box ao vivo/replay, vídeo em destaque,
  Shorts) carregavam o iframe do YouTube imediatamente, mesmo fora da
  viewport — pesado e desnecessário para quem não assiste. Trocados pelo
  componente `VideoFacade` (já existia, usado só no vídeo institucional):
  mostra uma miniatura com botão de play e só monta o iframe real no clique.
- Core Web Vitals (LCP/INP/CLS) não foram medidos nesta rodada — autorizado
  mas não executado por falta de acesso a uma ferramenta de medição real
  (PageSpeed Insights/CrUX) neste ambiente. Ver `ROADMAP_MELHORIAS.md`.

## 5. Segurança

- **Headers HTTP** (`next.config.ts`): `X-Frame-Options`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`,
  `Permissions-Policy` e `Strict-Transport-Security` já estão configurados
  globalmente (resultado da "Fase 2" de segurança, anterior a esta
  auditoria). **Content-Security-Policy foi deliberadamente deixado de
  fora** — há um comentário explícito no código explicando por quê: o site
  embute iframes do YouTube e carrega GA4/Meta Pixel/LinkedIn Insight, e
  um CSP mal calibrado quebra esses scripts silenciosamente, sem uma forma
  fácil de verificar visualmente neste ambiente. Não alterado nesta
  auditoria — ver `ROADMAP_MELHORIAS.md` para a proposta de como introduzir
  um com segurança (modo `Content-Security-Policy-Report-Only` primeiro).
- **Rate limiting**: toda rota pública de escrita (`/api/contact`,
  `/api/comments`, `/api/newsletter`, `/api/error-report`,
  `/api/password-reset-request`, `/api/track/*`, `/api/short-link`, etc.)
  já chama `checkRateLimit()`. A única rota sem chamada própria,
  `/api/s/[code]` (resolvedor de link curto), é somente leitura e não
  precisa — confirmado.
- **Open redirect**: auditado `/api/short-link` (só aceita URLs que já
  começam com o próprio domínio do site, com comentário explícito no código
  sobre o motivo) e os redirects de `src/proxy.ts`/`next.config.ts` — todos
  usam destinos fixos no código, nenhum é construído a partir de parâmetro
  de URL fornecido pelo visitante. Nenhum vetor de open redirect encontrado.
- **Upload de conteúdo**: corrigido o item 10 da seção 1 (SVG/GIF).
  `uploadPublicAudio()` já fazia sniffing de bytes reais; `uploadPublicFile`
  (anexos genéricos de chamados) continua confiando no `Content-Type`
  declarado — risco mais baixo porque esses arquivos não são servidos como
  HTML/SVG executável, mas listado no roadmap para revisão futura.
- **Dependências**: item 9 da seção 1.

## 6. Conclusão desta rodada

Os itens com risco de regressão real e sem forma de testar visualmente
neste ambiente (CSP, upgrade do `cheerio`, reorganização da home com dois
H1 concorrentes) foram **deliberadamente deixados fora** desta
implementação, por decisão explícita do usuário ou por exigirem validação
que este ambiente não permite fazer com segurança. Tudo o mais confirmado
nesta auditoria foi corrigido e validado (`tsc --noEmit`, `eslint`,
`next build`, e checagem manual via `curl` do HTML renderizado).
