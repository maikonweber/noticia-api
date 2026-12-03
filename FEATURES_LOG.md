# FEATURES_LOG — Notice (news.muttercorp.com.br)

## 2026-12-03 — Modo claro e escuro (branch `feat/theme-toggle`)
- Seletor de aparência no cabeçalho (desktop e celular) e na gaveta do menu: **Sistema**, **Claro** e **Escuro**. O padrão segue `prefers-color-scheme`. A escolha fica em `localStorage` (`notice-theme`) e um script no `<head>` aplica `data-theme` / classe `dark` antes da pintura, para não piscar o tema errado.
- Os tokens visuais já existentes (fundo sage no claro, verde-escuro no escuro) foram mantidos. O laranja dos botões passou de `#c45c26` para `#b44d1c` (contraste AA com o texto claro). Links e "Ler mais" usam `--accent-soft`, que já passava no AA nos dois temas. Anúncios do AdSense não são filtrados nem invertidos.
- Arquivos: `src/lib/theme.ts`, `src/components/theme/ThemeToggle.tsx`, `globals.css`, `layout.tsx`, `Header.tsx`, `MobileNav.tsx`.
- Produção (sem merge na `main`): HEAD detached em `a253531` (17:48 America/Sao_Paulo). SHA anterior da `main`: `3340889`. Backup do `.next` anterior: `/root/backups/notice-api/frontend-next-20261203-174031/`.
- **Rollback:** `cd /apps/production/notice-api/frontend && git checkout main && rm -rf .next && cp -a /root/backups/notice-api/frontend-next-20261203-174031 .next && pm2 restart notice-frontend --update-env && pm2 save`. Sem mudança de banco nem da API.

## 2026-12-03 — Em alta agora (branch `feat/trending`)
- **O que é:** página `/em-alta` com as histórias que mais fontes estão cobrindo nas últimas 24 h (agrupadas por assunto, com a matéria principal e "Como outras fontes cobriram"), mais os "assuntos que subiram hoje" (termos cuja participação nas notícias subiu frente aos dias anteriores). Cada assunto leva à busca (`/categoria/tecnologia?q=termo`, noindex). Entrou no menu (desktop e celular), no rodapé e no sitemap; tem JSON-LD (CollectionPage/ItemList + breadcrumb) e ISR de 5 min.
- **API (repo notice-api):** `GET /articles/trending?hours=24&limit=12`. Agrupamento por palavras do título ponderadas por raridade (IDF), em memória sobre os últimos 7 dias (`src/utils/trending.js`, `getTrending` no repositório), cache de 5 min, **sem migration**. Só entram grupos com 2+ fontes diferentes; spoilers são ignorados. Não depende de IDs estáveis (a ingestão troca os IDs): o resultado é recalculado a cada 5 min e o cache serve o último resultado se o banco falhar. Testes: `npm test` (node:test, 7 casos).
- **Frontend (repo noticia-api):** `src/app/em-alta/page.tsx`, `src/components/trending/TrendingStories.tsx`, `fetchTrending` (nunca lança), `?q=` nas páginas de categoria (`FeedView initialQuery`).
- Backup antes do deploy: `/root/backups/notice-api/notice_api-20261203-144022.dump` e `frontend-next-20261203-144022/` (build anterior); SHAs anteriores em `trending-prev-20261203-144022.txt` (API `add366b`, frontend `5be0836`).
- **Rollback:** `cd /apps/production/notice-api && git checkout master && cd frontend && git checkout main && rm -rf .next && cp -a /root/backups/notice-api/frontend-next-20261203-144022 .next && pm2 restart notice-api notice-frontend --update-env && pm2 save`. Sem mudança de banco: nada a desfazer.
- **Atenção (deploy):** nunca commitar o symlink `node_modules`/`.env` de um worktree (o `.gitignore` com `node_modules/` não ignora symlink): o `git checkout` em produção apagou `node_modules` da API por ~6 min (restaurado com `npm ci`).

## 2026-12-02 — Busca melhor em título e resumo (branch `feat/better-search`)
- A caixa de busca do feed passa a consultar título e resumo, com tolerância a acentos e erros de digitação (API `feat/better-search`). Placeholder: “Buscar notícias…”.
- Enquanto há um termo, a busca cobre **todas as categorias** (`searchScope=all`) e mostra o total “em todas as categorias”. O termo é destacado nos cards (`mark.search-hit`). Se não houver resultado, aparece um estado vazio com o termo pesquisado e o botão “Limpar busca”.
- Arquivos: `src/lib/searchHighlight.ts`, `src/components/articles/HighlightedText.tsx`, `SearchBar.tsx`, `EmptyState.tsx`, `ArticleCard.tsx`, `FeedView.tsx`, `src/lib/api/types.ts`, `src/lib/api/client.ts`, `src/app/globals.css`.
- **Rollback:** voltar o frontend de produção para `main` (commit anterior ao deploy), `npm run build` e `pm2 restart notice-frontend --update-env && pm2 save`. A API tem rollback próprio no FEATURES_LOG do repositório `notice-api`.
- **Merge** (2026-12-02, America/Sao_Paulo): `deploy/notice` (imagens nos cards + busca melhor, já contendo `feat/card-images` e `feat/better-search`) integrada por fast-forward na `main` (`0a31605`). As branches `feat/card-images`, `feat/better-search` e `deploy/notice` foram mantidas no remoto. A cópia de produção passou a apontar para a `main`.

## 2026-12-02 — Imagens nos cards (branch `feat/card-images`)
- API: nova coluna `articles.image_url` (migration `011_article_image.sql`). A ingestão captura a imagem de cada item RSS/Atom nesta ordem: `enclosure` (type image), `media:content` / `media:thumbnail` (prefere a maior), `itunes:image`, `<img>` no `description`/`content:encoded`. URLs relativas são resolvidas; ícones/pixels 1×1 e caminhos de tema (ex. toc-oferta) são descartados. ISO-8859-1 dos feeds continua decodificado pelo `fetchText`.
- Artigos já no banco: `scripts/backfill-article-images.js` reconsulta o feed da fonte e, se ainda faltar, busca `og:image`/`twitter:image` só do prefixo do HTML (timeout 7s, máx. 64 KiB, sem IPs privados). Não apaga artigos.
- Frontend (repo noticia-api, mesma branch): thumb no card da lista (16:9 no mobile, 4:3 à esquerda no desktop) e no "Leia também"; imagem na página da matéria; `og:image` e Twitter `summary_large_image` quando há figura e a notícia não é spoiler. Fallback visual no card se não houver imagem ou ela falhar (`<img loading="lazy">`, sem `next/image`, para não abrir o otimizador a dezenas de domínios de feed). Spoilers recebem blur. AdSense e o layout mobile das ofertas/banners não foram alterados.
- Backups: `/root/backups/notice-api/articles-before-image-YYYYMMDD-HHMMSS.dump` (tabela `articles` antes da migration).
- **Rollback**
  - Código: `cd /apps/production/notice-api && git checkout master && pm2 restart notice-api notice-worker --update-env && cd frontend && git checkout main && npm run build && pm2 restart notice-frontend --update-env && pm2 save` (use o SHA de `master`/`main` de antes do deploy desta branch; se o deploy foi em `deploy/notice`, volte a esse commit anterior).
  - Schema (opcional): `ALTER TABLE articles DROP COLUMN IF EXISTS image_url;` — só depois de reverter o código. Restaurar o dump da tabela se necessário.
- **Merge** (2026-12-02, America/Sao_Paulo): também entrou na `main` no fast-forward de `deploy/notice` (`0a31605`). A branch `feat/card-images` foi mantida no remoto.

## 2026-11-30 — Notícias relacionadas / "Leia também" (branch `feature/related-news`, API `741c1af`, frontend `cfb7f58`)
- API: `GET /articles/:id/related?limit=6` (máx. 20) — retorna `{ articleId, keywords, items[] }`, cada item com `relatedBy: "topic" | "category"`.
  - Ranking por palavras do título ponderadas por raridade (IDF) sobre um índice em memória das notícias dos últimos 30 dias (recarregado a cada 5 min, ~10 ms por requisição). Exige 2+ palavras em comum com peso suficiente ou 1 palavra rara (nome próprio). Mesma categoria tem bônus; títulos idênticos (mesma notícia em outra categoria) são descartados.
  - Se houver poucos matches, completa com as mais recentes da mesma categoria. 404 para id inexistente. `Cache-Control: public, max-age=300`.
  - Arquivos: `src/utils/relatedKeywords.js` (stopwords PT/EN), `findRelatedArticles` em `src/repositories/articlesRepository.js`, rota em `src/api/routes.js`. Sem migration.
- Frontend (repo noticia-api, mesma branch): bloco **"Leia também"** na página da notícia (`/articles/<id>`) com até 6 cards (categoria, fonte, data); spoilers continuam ocultos. Falha na API de relacionadas não quebra a página.
- Também nesta branch: commit "Snapshot produção 2026-11-27" com a decodificação de entidades HTML que estava em produção sem commit.
- Backups (2026-11-30 09:57 America/Sao_Paulo): `/root/backups/notice-api/env-20261130-125727.bak`, `frontend-env-20261130-125727.bak`, `notice_api-20261130-125727.dump`, `frontend-next-20261130-125727/` (build anterior), `api-src-20261130-125727.tgz`, `frontend-src-20261130-125727.tgz`, `api-prev-commit-20261130-125727.txt` (8a7122f + alterações não commitadas), `frontend-prev-commit-20261130-125727.txt` (7e9ea86 + alterações não commitadas).
- **Rollback** (volta ao estado de produção anterior, mantendo a correção de entidades de 27/11):
  - API: `cd /apps/production/notice-api && git checkout 9f2b3c2 && pm2 restart notice-api --update-env && pm2 save`
  - Frontend (rápido, sem rebuild): `cd /apps/production/notice-api/frontend && git checkout b9cc426 && rm -rf .next && cp -a /root/backups/notice-api/frontend-next-20261130-125727 .next && pm2 restart notice-frontend --update-env && pm2 save`
- **Merge** (2026-11-30, America/Sao_Paulo): `feature/related-news` integrada por fast-forward na `master` da API (`4a42dee`) e na `main` do frontend (`6d3cf97`). O commit de AdSense `7e9ea86` já estava na `main` remota do GitHub e permanece no histórico. A branch `feature/related-news` foi mantida no remoto. As cópias de produção passaram a apontar para a branch principal no mesmo commit (sem rebuild nem restart: árvore idêntica à que já rodava).

## 2026-11-27 — Google AdSense (branch `feat/adsense`)
- Meta `google-adsense-account` (`ca-pub-1638014307034538`) no layout raiz e script Auto Ads (`adsbygoogle.js`) no `<head>` nativo, sem `next/script`.
- `public/ads.txt`: `google.com, pub-1638014307034538, DIRECT, f08c47fec0942fa0`.
- Sem mudança de CSP/nginx: não havia Content-Security-Policy no Next nem no vhost `news.muttercorp.com.br`.
- Backups (2026-11-27 16:42 America/Sao_Paulo): `/root/backups/notice-api/env-20261127-204203.bak`, `frontend-env-20261127-204203.bak`, `frontend-next-20261127-204203/`, `frontend-src-20261127-204203.tgz`, `frontend-prev-commit-20261127-204203.txt` (fdbf114).

## 2026-11-27 — Texto de notícias sempre decodificado

- `src/lib/htmlText.ts` e `normalizeArticle()` em `fetchArticles`/`fetchArticle` decodificam entidades HTML (incluindo camadas) antes de exibir títulos, resumos, corpo e feeds.
- Garante que o site não volte a mostrar entidades cruas mesmo se a API enviar texto ainda sujo.
## 2026-11-24 — Categoria Animes + One Piece / spoilers (branch `feature/animes`)
- Nova categoria **Animes** (`/categoria/animes`), com 21 feeds RSS validados (PT-BR e EN): Anime News Network, MyAnimeList, Otaku USA, Anime Corner, Dexerto Anime, ComicBook Anime, CBR Anime, IntoxiAnime, AnimeNew, Anime United, JBox, Combo Infinito Animes, mais fontes dedicadas de One Piece (CBR, ScreenRant, GameRant, IntoxiAnime, Anime United, Combo Infinito, O Vício, Critical Hits e The Library of Ohara).
- Fontes descartadas por falha: Crunchyroll News (página HTML, não RSS; o `/rss/news` é feed de vídeos), Reddit r/OnePiece, r/OnePieceSpoilers e r/anime (403/404/429), Omelete, Sportskeeda (verificação humana), WorstGen, RSShub/Nitter, Fandom e várias tags mortas.
- Filtro destacado **One Piece** em `/categoria/animes?topic=one-piece` (também na API: `?topic=one-piece` ou `?onePiece=true`). Itens são marcados por palavras-chave (One Piece, Luffy, Oda, Elbaf, capítulos etc.) ou pelo nome da fonte.
- Selo **Spoiler** e texto/título ocultos com blur até o clique/toque (cards e página da notícia). Compartilhamento (Open Graph/Twitter) não antecipa o título do spoiler.
- Feeds: `/categoria/animes/feed.xml` e `/feed.json`, mais `/categoria/animes/feed.xml?topic=one-piece` listado em `/feeds`. Itens com spoiler saem com prefixo `[Spoiler]` no RSS.
- A seção aparece no nav desktop (link Animes + atalho na faixa de categorias), na gaveta mobile e nas abas de categoria.
- Sem migration de schema: flags calculadas na leitura. Deduplicação por URL dentro da mesma categoria na ingestão (evita o mesmo post de feeds geral + tag).
- Só entra na `main`/`master` depois do merge explícito; deploy de produção foi feito a partir desta branch.
- Backups (2026-11-24 16:24 America/Sao_Paulo): `/root/backups/notice-api/env-20261124-202438.bak`, `frontend-env-20261124-202438.bak`, `notice_api-20261124-202438.dump`, `frontend-next-20261124-202438/`, `frontend-src-20261124-202438.tgz`, `api-prev-commit-20261124-202438.txt` (eb64f7f), `frontend-prev-commit-20261124-202438.txt` (64060c4).
- **Rollback**: restaurar o dump se necessário; no frontend, `cd /apps/production/notice-api/frontend && git checkout main && rm -rf .next && cp -a /root/backups/notice-api/frontend-next-20261124-202438 .next && pm2 restart notice-frontend --update-env && pm2 save`. Na API, `cd /apps/production/notice-api && git checkout master && pm2 restart notice-api notice-worker --update-env && pm2 save`.


## 2026-11-23 — Feeds RSS / JSON Feed (branch `feature/rss-feeds`, repo noticia-api, commit `65de2ee`)
- **Feed geral**: `/feed.xml` (RSS 2.0) e `/feed.json` (JSON Feed 1.1) — 50 notícias mais recentes de todas as categorias.
- **Por categoria** (14): `/categoria/<slug>/feed.xml` e `/categoria/<slug>/feed.json` (slug inválido → 404).
- **CVEs**: `/vulnerabilidades/feed.xml` com filtros `?severity=CRITICAL,HIGH` e `?kev=1` (exploradas ativamente, CISA KEV), título com severidade/CVSS/KEV.
- Itens apontam para a página da notícia no Notice e trazem a fonte original (`<source>`, `dc:creator`, `external_url`). XML escapado e sem caracteres de controle; `Cache-Control: s-maxage=600`; 503 com `Retry-After` se a API cair.
- Página **`/feeds`** (lista todos os feeds com botões RSS / JSON / Copiar link), link "Feeds RSS / JSON" no rodapé, `/feeds` no sitemap.
- **Autodescoberta**: `<link rel="alternate" type="application/rss+xml|application/feed+json">` nas páginas de categoria, raiz e `/vulnerabilidades` (Feedly/Inoreader detectam colando a URL do site).
- Só frontend (Next route handlers usando a API pública existente); sem mudança de schema/API.
- Backups: `/root/backups/notice-api/env-20261123-140032.bak`, `frontend-env-20261123-140032.bak`, `notice_api-20261123-140032.dump`, `frontend-next-20261123-140032/` (build anterior), `frontend-src-next-20261123-140032.tgz`, `frontend-prev-commit-20261123-140032.txt` (7b62e85).
- **Rollback**: `cd /apps/production/notice-api/frontend && git checkout main && npm run build && pm2 restart notice-frontend --update-env && pm2 save` (rápido, sem rebuild: `rm -rf .next && cp -a /root/backups/notice-api/frontend-next-20261123-140032 .next && git checkout main && pm2 restart notice-frontend`).

## 2026-11-19 — Versão mobile + PWA + correção de erros (branch `feature/mobile-pwa`)

### Erros corrigidos
- **Hidratação React #418** (texto diferente entre servidor e navegador): datas relativas ("há 5 min") e datas sem fuso fixo. Agora `RelativeTime` (useSyncExternalStore) renderiza data absoluta no SSR e troca para relativa no cliente; `formatArticleDate` usa `America/Sao_Paulo`.
- **`/_vercel/insights/script.js` 404** em todas as páginas: `<Analytics />` da Vercel só é renderizado quando `VERCEL` está definido.
- **Ofertas Shopee 401/502 no navegador**: o front chamava `/shopee/products?refresh=true` (exige runner token → 401) e o modo "live" falhava com 502 do upstream Shopee. O navegador agora usa só o catálogo em cache (`/shopee/catalog`).
- **Log do PM2 cheio de "Failed to find Server Action" / "Expected RSC response"** (scanners automáticos tipo React2Shell): `src/proxy.ts` responde 405 para métodos não-GET e 400 para header `Next-Action` (o site não usa Server Actions).
- `theme-color` migrado de `metadata.other` para `export const viewport` (padrão do Next 16); links "/" do header/rodapé/breadcrumb apontam direto para `/categoria/tecnologia` (evita redirect 308).
- Lint: removidos `setState` síncronos em efeitos nos componentes alterados (FeedView remonta por `key={category}`, SearchBar sem efeito de sync).

### Mobile
- Header compacto + **menu hambúrguer** e **barra inferior fixa** (Notícias · Categorias · CVEs · Ofertas) com gaveta de categorias (bottom sheet); respeita safe-area (iPhone com notch).
- Categorias e filtros de fonte viram **listas roláveis na horizontal** no celular (centraliza a ativa).
- Cards com área de toque no card inteiro, alvos ≥ 44px, inputs com 16px (sem zoom no iOS), sem rolagem horizontal (verificado em 375/414px).
- **"Carregar mais" + rolagem infinita** (até 5 páginas automáticas) no feed e na lista de CVEs.
- `/vulnerabilidades`: busca fixa no topo + botão **Filtros** que abre bottom sheet (severidade, KEV, ordenação, "Limpar", contador de filtros ativos).
- Página da notícia: botão **Compartilhar** (Web Share API / copiar link) e botões em largura total.

### PWA (instalável)
- `src/app/manifest.ts` (`/manifest.webmanifest`): nome, ícones 192/512 + maskable, standalone, atalhos (CVEs, Segurança, IA).
- Ícones `public/icon-*.png`, `apple-touch-icon.png`; `appleWebApp` meta para iOS.
- Service worker `public/sw.js`: páginas network-first com cache das últimas 40 abertas (leitura offline), `/_next/static` cache-first, API de notícias/CVEs network-first, imagens stale-while-revalidate; fallback `public/offline.html` (lista as páginas salvas).
- Botão **"Instalar o app Notice"** no menu (prompt nativo no Android/Chrome; instruções no iOS).

## 2026-11-18 — CVEs e novas categorias (branch `feature/cves-more-feeds`)
- Página `/vulnerabilidades` e detalhe `/vulnerabilidades/[id]` (NVD, CISA KEV, GitHub Advisories) com selos de severidade, filtros e busca.
- Novas categorias: Segurança, IA, Economia, Brasil, Mundo, Ciência.
