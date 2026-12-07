# PROGRESS — Diário de progresso

## 2026-12-06 — Fase 0: Análise e governança ✅

**Feito:**
- Confirmado trabalho na branch `refactor-local-ai` (limpa, sem alterações de código).
- Análise completa de `package.json`, estrutura de diretórios, componentes, dados e `public/`.
- Criados `AGENTS.md` (raiz) e `docs/ai-workspace/{ANALYSIS,REFACTORING_PLAN,PROGRESS}.md`.
- Descobertas registradas em `ANALYSIS.md`; plano em 5 fases em `REFACTORING_PLAN.md`.

**Principais descobertas (resumo):**
- CRA `react-scripts` 5.0.1 descontinuado → plano de migração para Vite (Fase 3).
- ~400 MB de imagens não otimizadas em `public/` (3 arquivos de ~3 MB cada); `build/` (409 MB) versionado no git; imagens duplicadas em `src/`, `src/components/` e `public/`.
- `index.html` com `lang="en"`, meta description duplicada e 8 links de fontes.
- Modal de escritores inacessível por teclado; alts genéricos; dois `<h1>` por página.
- Lixos no repositório: `public/Nova pasta/`, arquivo `h origin mastergit push origin master` na raiz.

**Decisões:**
- Migrar build para Vite (Fase 3) — manter URLs públicas de imagens estáveis.
- Não reescrever histórico git (316 MiB de pack é aceitável fora do escopo).
- `react-alice-carousel`: decisão de substituição será registrada aqui antes da Fase 3.

**Pendências que exigem aprovação do usuário:**
- Fase 1: remover lixos e ajustar `package.json`; desversionar `build/` (`git rm -r --cached`).
- Fase 2: remover imagens duplicadas não usadas e reestruturar `public/images/` (checar referências externas antes de renomear caminhos).

**Próxima etapa sugerida:** Fase 1 (higiene do repositório) — aguardando aprovação.

## 2026-12-06 — Etapa 2: Migração CRA → Vite ✅

**Feito:**
- `vite.config.js` criado: plugin `jsx-in-js` customizado (transforma JSX em arquivos `.js` via esbuild — convenção CRA preservada, nenhum arquivo-fonte renomeado), plugin `react()`, `define: { 'process.env.PUBLIC_URL': "/" }` (resolve as 10 ocorrências no código-fonte sem alterá-lo), porta 3000 no dev, saída `dist/`.
- `index.html` (raiz) criado como entry point do Vite (convertido de `public/index.html`; `%PUBLIC_URL%` → caminhos absolutos; `lang="en"`, meta description duplicada e 8 links de fontes foram preservados fielmente — limpeza fica para a etapa 9).
- `public/index.html` removido (substituído pelo da raiz; evita conflito com o `dist/index.html`).
- `package.json` reescrito: scripts `dev`/`build`/`preview` (Vite); removidos `react-scripts`, `@babel/*` (3 pacotes), `eslintConfig`, `browserslist`, `homepage`, `"main"`; `@testing-library/*` movidos para devDependencies; adicionados `vite@5.4.21` e `@vitejs/plugin-react@4.7.0` (dev). Script `test` removido por ora — Vitest entra na etapa 10 (`src/App.test.js` e `src/setupTests.js` intactos).
- `netlify.toml` criado: `command = "npm run build"`, `publish = "dist"` (o Vite emite em `dist/`, não em `build/`). ⚠️ Se o publish directory estiver fixado no painel do Netlify, atualizá-lo para `dist` ou conectar o `netlify.toml` via repositório.
- `.gitignore` atualizado: `dist/`, `build/`, `.vite/`.
- `src/components/Menu.css`: `@import` de fonte movido para o topo do arquivo (corrige aviso `@import must precede all other statements`; sem mudança de comportamento).
- `npm install` sem erros; `npm audit` caiu de **96 vulnerabilidades (5 critical)** para **12 (0 critical, 10 high, 2 moderate)** — react-scripts descontinuado removido. Detalhamento final fica para a etapa 3.

**Validação (preview + dev):**
- `npm run build`: **1,5 s** (CRA: ~9 s). Bundle JS: 247,80 kB (gzip **78,21 kB**) vs baseline CRA 78,96 kB gzip; CSS gzip 3,73 kB vs 3,81 kB.
- `dist/` contém `index.html`, `_redirects` (`/* /index.html 200`), assets com hash e todo o conteúdo de `public/` copiado sem alteração de URLs.
- Smoke test `vite preview` (porta 4173): todas as 6 rotas (`/`, `/escritores`, `/textos`, `/sobre`, `/eventos`, `/fotos`) → 200; gtag/G-8118SF6B32 presente no HTML; imagens públicas servidas com 200.
- Smoke test `vite dev` (porta 3000): rotas 200; `/src/index.js` compila (JSX em `.js` ok).

**Decisões:**
- Vite 5 (estável, Node 20 compatível) em vez de Vite 7 — upgrade pode ser reavaliado na etapa 3 (revisão de dependências).
- JSX em `.js` mantido via plugin esbuild, evitando renomear ~20 arquivos na mesma etapa (reduz risco; renomeação pode ser decidida depois).

**Próxima etapa:** Etapa 1 formal (baseline — já registrado em `BASELINE.md`), Etapas 4–5 (duplicados e desversionar `build/`), depois apresentar resultados ao usuário antes do redesign visual (etapa 6+).

## 2026-12-06 — Etapas 4 e 5: duplicados e desversionamento de build/ ✅

**Etapa 4 (commit `330dd69`):** removidos ~20 arquivos duplicados/não referenciados (~68 MB): `background.jpg`, `bannerfundokalunia.png` (27 MB), `bannerkalunia.png`, `foto2.jpg`, `foto3.jpg`, `fotomeio.jpg`, `writer1-3.jpg` (cópias em `src/` raiz, `src/components/` e `src/images/`), arquivo de lixo `"h origin mastergit push origin master"` e `public/Nova pasta/`. Re-verificado via grep que nada importa/URLa esses caminhos; o app usa as cópias de `public/` via `PUBLIC_URL`. Mantidos os referenciados: `src/images/background.jpg`, `src/components/fundofundo.png`, `src/logo.svg` (decisão adiada para a fase de redesign).

**Etapa 5 (commit `acaa1ba`):** `git rm -r --cached build` — 409 MB de artefatos saem do controle de versão; `build/` e `dist/` no `.gitignore`. Histórico não reescrito (decisão da Fase 0).

**Validação pós-remoção:** `npm run build` OK em 1,4 s; bundle idêntico (JS gzip 78,21 kB). Nota Windows: servidores dev/preview residualmente ativos travam o `dist/` durante o build (`taskkill //F //IM node.exe` resolve).

**Status geral das etapas aprovadas:** 1 ✅ (baseline, `BASELINE.md`) · 2 ✅ (Vite) · 3 ✅ (revisão de dependências, ver seção abaixo) · 4 ✅ · 5 ✅ · 6–10 ⏳ (aguardam início do redesign visual).

## 2026-12-06 — Etapa 3: Revisão de dependências ✅

**Feito:**
- `react-router-dom` 6.30 → **7.18** (mesma API usada pelo projeto — `BrowserRouter`/`Routes`/`Route` não mudaram; sem uso de APIs legadas como `Switch`/`withRouter`).
- `web-vitals` 3 → **6** (API `onCLS`/`onINP` compatível; usado em `reportWebVitals.js`).
- `react-alice-carousel` → **embla-carousel-react** (alternativa mais leve, acessível e mantida; componente compartilhado criado em `src/components/Carousel.js`).
- `@testing-library/react` 13→**16**, `@testing-library/jest-dom` 5→**6**, `@testing-library/user-event` 13→**14** (dev).
- React 18.2 → **19.3** (sem APIs legadas no código; ver tradeoff abaixo).
- Vite 5.4 → **8.4.1** + `@vitejs/plugin-react` 4.7 → **6.3.1**.

**Decisões de major (avaliadas conforme política do usuário):**
- **React 19:** sem breaking changes relevantes neste projeto (sem context legacy, sem refs como string, sem findDOMNode). Tradeoff: JS gzip 76,6 → **100,0 kB** (react-dom 19 maior). Mitigação futura: code splitting por rota (etapa 9).
- **react-router 7:** rodando em modo de compatibilidade com a API do v6; sem código legado. Sem risco adicional identificado.
- **Vite 8 (Rolldown/oxc):** o parser padrão desabilita JSX em `.js` (convenção CRA preservada exige suporte). Solução: plugin customizado `jsx-in-js` em `vite.config.js` usando `transformWithOxc(code, id, { lang: 'jsx' })` (substitui o `transformWithEsbuild`, removido no Vite 8). Build funcional, **1,28 s**, e o bloco `optimizeDeps.esbuildOptions` (deprecated) foi removido do config.
- **`npm audit fix --force`: nunca usado.**

**Vulnerabilidades:** 96 (CRA, início) → 12 (Vite 5) → **0 com Vite 8.4.1**. Todas as 9 restantes eram de dev/build (browserslist, esbuild, lodash, nanoid, picomatch, postcss, source-map-js, terser via vite) e foram eliminadas pelo upgrade do Vite.

**Validação (preview + dev, Vite 8.4.1):**
- `npm run build`: **1,28 s**. JS gzip **99,81 kB** + chunk web-vitals 3,22 kB; CSS gzip **3,30 kB** (melhor que CRA 3,81 kB).
- Smoke test `vite preview`: 6 rotas (`/`, `/escritores`, `/textos`, `/sobre`, `/eventos`, `/fotos`) → **200**; GA `G-8118SF6B32` presente.
- Smoke test `vite dev` (porta 3000): 200 em `/` e `/src/index.js` (JSX em `.js` compila).
- Node v20.19.0 (atende `^20.19.0 || >=22.12` do Vite 8).

**Próxima etapa:** apresentar resultados ao usuário; então etapa 6 (Design System) e 7 (redesign radical das páginas) com as referências visuais em `docs/design-references/`.

## 2026-12-06 — Etapa 6: Design System ✅

**Feito:**
- `src/styles/tokens.css` criado — tokens centralizados: cores (creme `#f5eee1`, vinho `#5a1e2b`, vinho profundo, bordô, dourado `#b08a3e` + variantes, ink, hairline dourado), tipografia (display **Playfair Display**, corpo **Merriweather** preservada, script **Caveat**, UI system), escala fluida `--text-xs..3xl`, espaçamentos 4px `--space-1..9`, alturas de linha, tracking, sombras, raios, transições, z-index, containers (max/reading).
- `src/styles/base.css` criado — reset moderno, body com tokens, foco visível global (dourado), `prefers-reduced-motion`, `::selection` vinho, utilitários editoriais compartilhados: `.container`, `.page-header`, `.eyebrow`, `.page-title` (com filete dourado via `::after`) e `.page-intro`.
- `src/index.css` reescrito: importa `styles/base.css` (única fonte de estilos globais); regra de `code` preservada.
- `index.html`: links de fontes consolidados (8 → 1 link Google Fonts + preconnect). Fontes antigas (Nanum Pen Script, Pacifico, Satisfy, Great Vibes, Dancing Script, Parisienne) não são mais carregadas — grep confirma zero referências em `src/`.

**Pendências Etapa 9 (index.html):** `lang="en"` → pt-BR, meta description duplicada (2 metas), meta viewport duplicada, `theme-color #000000`.

## 2026-12-06 — Etapa 7: Redesign radical das páginas ✅

**Diretrizes aplicadas** (referências em `docs/design-references/`): estética de revista literária digital — creme/papel, vinho, filetes dourados, tipografia editorial Playfair + Merriweather, espaçamentos generosos. Nenhuma imagem fictícia das referências foi usada como conteúdo.

**Feito (por página/componente):**
- **Header:** masthead vinho com textura `fundofundo.png` + véu gradiente; h1 escopado; kicker dourado uppercase "literatura · cultura · Atibaia e região" (derivado das metas existentes — nada inventado).
- **Menu:** sticky, fundo vinho profundo, filetes dourados, `NavLink` com estado ativo, `aria-label="Navegação principal"`, rotas declarativas.
- **App/Home:** `<main>` semântico; hero editorial (eyebrow + título "B E M - V I N D O S(AS)!" preservado + tagline preservada); carrossel em `.container`; textura de papel via `body::before` opacity 0.06.
- **Escritores:** modal acessível (role=dialog, aria-modal, Escape, focus trap Tab/Shift+Tab, foco inicial no Fechar, devolução de foco ao card); cards navegáveis por teclado (role=button, tabIndex=0, Enter/Espaço); `loading="lazy"`; alts melhorados.
- **Textos:** `<main>` + page-header (h2→h1 único); CSS morto removido (regras alice-carousel, tema roxo #6c5ce7) — 391→155 linhas.
- **Eventos:** `<main>` + page-header com intro do evento preservada ("Salada Literária", Georges Elia Zaki); carrossel com lógica vertical/horizontal intacta (`handleImageLoad`); alts e lazy loading.
- **Fotos:** `<main>` + page-header; cards creme com hairline dourado.
- **Sobre:** texto histórico integral de Juliana Gobbe preservado; cartão creme editorial sobre fundo creme.
- **Carousel.css:** setas vinho/dourado, dots dourados ativos — tokens.
- **`src/logo.svg` removido** (era o logo React padrão do CRA, sem nenhuma referência no projeto — verificado via grep em `src/` e `public/`).

**Varreduras de consistência:** zero ocorrências de `#622b2b`, de fontes antigas e de CSS morto em `src/`; todos os `var(--*)` referenciados existem em `tokens.css` (adicionado `--leading-loose` que faltava).

**Validação:** `npm run build` OK — JS 305,71 kB (gzip **100,34 kB**), CSS 14,99 kB (gzip **3,71 kB**), 928 ms. Smoke test `vite preview` (4173): 6 rotas → **200**. Sem ferramenta de screenshot no ambiente — validação visual final cabe ao usuário (dev server na porta 3000).

**Pendências conhecidas (não bloqueantes):** `monthlyTexts.js` mês 2 pula "26.png" — não alterado sem aprovação do usuário.

**Próximas etapas:** 8 (otimização de imagens — atenção: 3 arquivos ~3 MB em `public/`), 9 (acessibilidade/SEO: lang pt-BR, metas duplicadas, theme-color, code splitting), 10 (testes automatizados).
## 2026-12-06 — CORREÇÃO: regressão de imagens no dev (após Etapa 7) ✅

**Sintoma reportado pelo usuário:** no navegador (dev server, porta 3000), logo do cabeçalho, fotos do carrossel da Home e retratos dos escritores não carregavam; fundos CSS (`url()`) funcionavam normalmente.

**Causa raiz (confirmada empiricamente):** o `define` de config do Vite 8.4.1 (Rolldown/oxc) **não é aplicado aos módulos fonte no modo dev**. Verificado via `curl http://localhost:3000/src/App.js`: o código servido continha `process.env.PUBLIC_URL` **literal** (3 ocorrências). No navegador, `process` não existe → os `src` das imagens quebravam. Os fundos não quebravam porque `url()` em CSS é resolvido pelo bundler, não pelo `define`. O **build de produção não era afetado** (o `define` funciona no build — verificado: `dist/assets/*.js` sem ocorrências de `process.env.PUBLIC_URL`).

**Verificações do checklist do usuário (todas concluídas):**
1. Resolução de `process.env.PUBLIC_URL` no Vite: confirmada a falha apenas no modo dev (acima).
2. Caminhos em `public/`, `writers.json`, `monthlyTexts.js`: todas as referências existem em disco — `writer1..11.jpg`, `maislindaquegiselle.jpg`, `eventos/1..29.jpg`, `textos/{1,2,3}_mes/`, `fotos/foto1..N`. Caminhos absolutos (`/images/...`) consistentes.
3. Remoções da limpeza de duplicados (commit `330dd69`): `git diff 06590f1 HEAD -- public/` mostra apenas 3 remoções legítimas — `Nova pasta/favicon.ico`, `Nova pasta/faviconn.ico.png` (lixo duplicado) e `public/index.html` (movido para a raiz, exigência do Vite). **Nenhuma imagem removida indevidamente.**
4. Comparação com base `06590f1`: concluída (item anterior) — nada a restaurar.
5. Maiúsculas/minúsculas e absolutos vs relativos: sem divergências — todas as referências batem com os nomes em disco.
6. Validação de carregamento REAL (não só status de rota): em dev (3000) e em produção (`vite preview` 4173), 11+ URLs de imagem retornaram **200 com content-type `image/*` e tamanho > 0** (ex.: `/images/writer4.jpg` 190.695 B, `/images/eventos/29.jpg` 37.141 B, `/images/textos/2_mes/capa.png` 2.159.015 B).

**Solução implementada:** `vite.config.js` — novo plugin `craPublicUrl()` (enforce: 'pre') que substitui `process.env.PUBLIC_URL` por `"/"` em tempo de transform, garantindo comportamento idêntico em dev e build; o `define` de config foi removido (fonte única de verdade). Código-fonte das páginas NÃO foi alterado (convenção CRA preservada).

**Observação pré-existente (não é regressão):** `TextosPage.js` usa fallback `onError` → `/placeholder.png`, que **nunca existiu** no repositório (nem em `06590f1`). Na era CRA, esse 404 já era mascarado pelo fallback do dev server. Registrado para tratamento na Etapa 9.

**Validação pós-correção:** dev serve `bannerkalunia.png`, `fotomeio/foto2/foto3`, retratos, eventos, textos e fotos com content-type/bytes corretos; `npm run build` OK (JS 305,71 kB / gzip 100,34 kB); preview de produção serve as mesmas imagens.

## 2026-12-06 — CORREÇÃO REAL: valor da substituição de PUBLIC_URL ("") — regressão de imagens encerrada ✅

**Diagnóstico adicional (screenshot do usuário ainda mostrava imagens quebradas após a 1ª correção):**
A primeira correção substituía `process.env.PUBLIC_URL` por `"/"`, gerando URLs como `//bannerkalunia.png` — o browser interpreta `//host` como URL protocolo-relativa e requisita `http://bannerkalunia.png` (domínio inexistente) → imagens quebradas. Fundos CSS continuavam OK porque o `url()` é resolvido pelo bundler sem passar pela constante.

**Correção definitiva:** no plugin `craPublicUrl()` (vite.config.js), a substituição passou de `"/"` para `""` — replicando fielmente a convenção CRA (sem `homepage` relativo, `PUBLIC_URL` é string vazia; `${""}/arquivo.jpg` → `/arquivo.jpg`, root-relative). Os valores em `writers.json` (`/images/writerN.jpg`) e `monthlyTexts.js` já são root-relative e agora se encaixam sem double-slash.

**Validação pós-correção:**
- Dev (3000): código servido com `src: \`${""}/bannerkalunia.png\`` (resolve para `/bannerkalunia.png`); banner, fotomeio, writer4, eventos/29 retornam 200 + content-type de imagem.
- Build: OK (JS 305,70 kB / gzip 100,34 kB); bundle contém `src:\`/bannerkalunia.png\`` literal, zero `process.env.PUBLIC_URL`.
- Preview (4173): banner e retratos servidos com 200 + image/*.

**Commit:** `fix: substituir PUBLIC_URL por string vazia (corrige URLs protocolo-relativas //arquivo)` — sem push.

## 2026-12-06 — SEGUNDA ITERAÇÃO DE DESIGN (autorizada; etapa 8 segue bloqueada) ✅

**Escopo aprovado pelo usuário:** cabeçalho compacto, menu mobile acessível, quebra de títulos corrigida, espaçamentos reduzidos, textura de papel discreta, Home em formato de revista literária digital, cards de escritores maiores, galeria de fotos em grid com lightbox acessível, rodapé completo, uso horizontal em telas grandes, contraste confortável. Somente conteúdos e fotografias reais.

**Implementado:**
- **Home (App.js/App.css):** reescrita como revista digital — hero compacto (eyebrow + título em 2 spans `nowrap`), carrossel fotomeio/foto2/foto3 mantido, seções "Escritores e escritoras" (grid com retratos dos 12 writers), "Textos do mês" (3 meses de `monthlyTexts.js`), split Eventos (fotos reais 1–4) + Sobre o coletivo (1º parágrafo real).
- **Fonte única de verdade:** `src/data/coletivo.js` (texto histórico real 2017/Atibaia, 5 parágrafos + assinatura de Juliana Gobbe). SobrePage.js reescrito para consumir; SobrePage.css ganhou `.sobre-subtitulo`/`.sobre-assinatura`.
- **Rodapé:** `Footer.js`/`Footer.css` (faixa vinho, dourado, logo/bannerkalunia.png, responsivo ≥900px).
- **Acessibilidade:** skip link "Pular para o conteúdo principal" no App; `id="conteudo-principal"` no `<main>` das 6 páginas; trava de rolagem `body.lightbox-open`.
- **Galeria de fotos:** FotosPage.js reescrita — grid responsivo (29 fotos reais, `loading="lazy"`, aspect-ratio 4/3) + lightbox acessível (`role="dialog"`, `aria-modal`, ESC, setas ←/→, focus trap, devolução de foco ao gatilho, legenda "Foto N de 29"). FotosPage.css reescrito.
- **Cards de escritores:** `.writers-grid` 200px → 260px (desktop), 150px → 180px (mobile).
- **Limpeza:** `src/components/fundofundo.png` duplicado removido; Header.css referencia `/fundofundo.png` (cópia pública).
- **Tokens:** transições do FotosPage.css alinhadas à convenção `--dur-*`/`--ease-out` (não existia `--transition-base`).

**Validação:** `npm run build` OK — JS 312,67 kB (gzip **101,64 kB**), CSS 25,39 kB (gzip 5,22 kB), 715 ms. Smoke test pendente no dev (abaixo). Sem ferramenta de screenshot — validação visual final cabe ao usuário.

**Pendências:** etapa 8 (otimização de imagens) BLOQUEADA até validação visual do usuário; `placeholder.png` inexistente (TextosPage onError); `public/manifest.json` ainda "React App".

## 2026-12-06 — CORREÇÃO: modal dos escritores com fundo transparente ✅

**Sintoma reportado pelo usuário (validação manual):** o modal de biografia dos escritores apresentava fundo transparente, sobrepondo o texto à página e ficando ilegível.

**Causa raiz (confirmada):** `var(--color-surface)` era usado em **7 pontos** (`App.css` ×2, `FotosPage.css`, `SobrePage.css`, `TextosPage.css`, `WritersPage.css` ×2), mas o token **nunca foi definido** em `tokens.css` (esquecido na Etapa 6). Em CSS, `var()` indefinido torna a declaração inválida → `background-color` caía para `transparent`. O lightbox da galeria **não** tinha o problema (usa `rgba` literal em `FotosPage.css`) — verificado.

**Solução:**
- `tokens.css`: token `--color-surface: #fcf8ef` (creme opaco) definido no bloco de estados/funcionais.
- `WritersPage.js`: `role="dialog"`/`aria-modal`/`aria-labelledby` movidos para `.modal-content`; nome do escritor em `<h2 id="modal-escritor-nome">`; botão de fechar ✕ no canto superior direito (`aria-label="Fechar biografia"`) substituindo o botão "Fechar" inferior; trava de rolagem da página (`body.lightbox-open`) enquanto o modal está aberto.
- `WritersPage.css`: `.modal-content` com fundo creme opaco, borda completa dourada discreta (1px `--color-gold-soft` + filete 3px dourado no topo) e sombra elegante; layout grid 2 colunas em desktop (retrato esquerda ~180–240px + bio direita com rolagem interna); coluna única em mobile (≤600px); nome em destaque; dimensões limitadas pela viewport.

**Validação:** `npm run build` OK — JS 312,93 kB (gzip 101,67 kB), CSS 25,82 kB (gzip 5,30 kB), 724 ms. Sem órfãos da classe antiga `.close-button`. Validação visual final (desktop/mobile) cabe ao usuário.

## 2026-12-06 — AJUSTES DE UX (item 2 da fila final; autorizado) ✅

**Escopo:** indicadores de carrossel → contador textual; ampliação dos textos literários; tipografia confortável para público idoso; salvaguarda de overflow horizontal.

**Implementado:**
- `Carousel.js`/`Carousel.css`: removidos dots (indicadores excessivos em telas pequenas); agora exibe contador textual "N de M" (`aria-live="polite"`, numerais tabulares) quando há mais de 1 item.
- `TextosPage.js`/`TextosPage.css`: removido `onError` apontando para `placeholder.png` (arquivo nunca existiu — fonte de imagens quebradas). Imagens de textos literários agora são botões com `cursor: zoom-in` que abrem um lightbox de leitura acessível (`role="dialog"`/`aria-modal`, ESC fecha, trava de rolagem via `body.lightbox-open`, foco vai ao ✕ e é restaurado à imagem de origem). `loading="eager"` apenas na 1ª imagem do mês selecionado; botões de mês com `aria-pressed` + `role="group"`.
- `tokens.css`: `--text-base` 17–19px (antes 16–18px) e `--text-sm` 14→15px — melhora legibilidade de corpo de texto e menus para leitores idosos, sem alterar o layout aprovado.
- `base.css`: `body { overflow-x: clip }` como salvaguarda contra overflow horizontal acidental.

**Validação:** `npm run build` OK — JS 313,95 kB (gzip 101,85 kB), CSS 26,24 kB (gzip 5,37 kB), 617 ms. **Limitação:** sem ferramenta de screenshot/headless browser nesta sessão; contadores, lightbox de leitura e quebras de texto em 320–2560px exigem validação humana.


## 2026-12-06 — LAYOUT HORIZONTAL AMPLO (pedido do usuário) ✅

**Escopo:** aproveitamento horizontal em monitores grandes (1080p/1440p/4K), hero da Home em duas colunas, centralização de larguras nos tokens.

**Implementado:**
- `tokens.css`: `--container-max: min(90vw, 100rem)` (teto 1600px, ~90% da largura); `--container-wide: min(92vw, 106rem)` (cabeçalho/navegação, teto 1696px); `--container-reading: 66ch` preservado para textos longos/bios (conforto de leitura).
- `App.js`/`App.css`: hero da Home reestruturado como grid — coluna única no mobile; em ≥1024px composição de duas colunas (apresentação textual à esquerda, carrossel fotográfico à direita). Seção standalone `home-carousel` removida (CSS morto eliminado). Textos do hero alinhados à esquerda em desktop, centralizados no mobile.
- Consumers dos tokens (base.css `.container`/`.container-wide`, Footer.css, Menu.css, Header.css, TextosPage.css) herdam automaticamente; grids auto-fill de escritores/fotos/eventos passam a aproveitar a largura maior sem mudança de código.

**Validação:** `npm run build` OK — JS 313,97 kB (gzip 101,85 kB), CSS 26,49 kB (gzip 5,42 kB), 567 ms. Commit `1d63889`. **Limitação:** sem ferramenta de screenshot — validação visual do layout amplo (320–2560px) cabe ao usuário.

## 2026-12-06 — ETAPA 8: OTIMIZAÇÃO DE IMAGENS ✅

**Inventário inicial:** `public/` = **405,2 MB** em imagens. Duplicatas confirmadas por md5: `public/images/1–45.png` (raiz) == `images/textos/2_mes/N.png`; `public/writer1-3.jpg` == `images/writerN.jpg`; `background.jpg` triplicado.

**Ações:**
1. **Remoção de duplicatas não referenciadas** (md5 + grep em `src/`): `public/images/1–45.png` + `46–57.jpg` (104,3 MB), `public/writer1-3.jpg` (raiz), `public/images/Nova pasta/` (2,1 MB), `images/textos/2_mes/46–57.jpg` duplicadas (14,1 MB). ~120,7 MB. Recuperável do histórico Git se necessário.
2. **Eventos:** 29 JPGs 8160×4592 → 1920px q80 progressive/mozjpeg, mesmos nomes. **142,5 MB → 5,0 MB (−96,5%)**.
3. **JPGs raiz** (`fotomeio/2/3`, `background` — carrossel Home/LCP): 1920px q85. **9 MB → 1 MB (−89,3%)**.
4. **Textos literários 1_mes/2_mes:** PNGs → **WebP q95** (q95 = quase sem perdas; restrição do usuário: não comprimir agressivamente textos). Mesmos nomes base. **109,7 MB → 23,2 MB**. Referências em `monthlyTexts.js` atualizadas `.png`→`.webp`.
5. **3_mes:** 21 JPGs re-encode q80 progressive: **15,4 MB → 3,2 MB**.
6. **fundofundo.png:** palette 128 cores, dither 0: **994 KB → 301 KB**.
7. **Preservados de propósito** (conteúdo único, não referenciado — aguardam decisão humana): `images/evento.jpg` (505 KB), `images/maria-cassavia.jpg` (126 KB). Já adequados, sem alteração: `images/fotos/` (4,9 MB), `writer1-11.jpg`, `bannerkalunia.png`, logos, `maislindaquegiselle.jpg`.

**Resultado total: `public/` 405,2 MB → 39,8 MB (−365,4 MB, −90,2%).**

**Validação (evidência real, não só HTTP 200):**
- **Build de produção:** 161 referências de imagem servidas com fallback SPA; todas 200 + Content-Type correto + **decodificação efetiva via sharp** — 0 falhas.
- **Dev server (Vite):** webp de textos, eventos, fotomeio, fundofundo, writer1 — todos 200, Content-Type correto, decodificados.
- `npm run build` OK: JS 314,03 kB (gzip 101,86), CSS 26,49 kB (gzip 5,42), 463 ms.
- Grep final: nenhuma referência órfã em `src/`.

**Justificativa técnica da devDep `sharp`:** otimização de imagens em lote (resize/WebP/JPEG/palette), usada apenas em scripts auxiliares locais (`.tmp-ai/`, fora do versionamento); não entra no bundle.

**Ponto para validação humana:** conferir visualmente os textos literários (WebP q95) e as fotos de eventos redimensionadas — legibilidade e qualidade perceptível.

## 2026-12-06 — ETAPA 9: SEO / ACESSIBILIDADE / PERFORMANCE ✅

**Commits:** `4121e61` (fix mensal png→webp pendente da Etapa 8) e `727fa91` (Etapa 9).

**Implementado:**
1. **Metadados por rota:** novo hook `src/hooks/usePageMeta.js` (title, description, canonical via `window.location.origin`, Open Graph, Twitter Card) integrado na Home (`App.js`) e nas 5 páginas lazy.
2. **`index.html` reescrito:** `lang="pt-BR"`, metadados duplicados removidos, OG/Twitter defaults, JSON-LD `Organization` (apenas dados reais do coletivo), `theme-color #5a1e2b`, Google Fonts, GA `G-8118SF6B32` preservado.
3. **Code splitting:** 5 páginas internas com `React.lazy` + `Suspense`; Home mantida eager (LCP). Bundles iniciais: index.js 306,87 kB (gzip 100,54) + chunks de página de 0,88–3,04 kB; CSS index 15,94 kB (gzip 3,90).
4. **Sitemap:** plugin `emitSitemap()` em `vite.config.js` gera `dist/sitemap.xml` (6 rotas) em build **somente quando `SITE_URL` ou `URL` estiver definida** (Netlify define `URL` automaticamente). Sem URL → aviso e skip. **Decisão: nunca inventar domínio.**
5. **`public/manifest.json`:** identidade real do coletivo (removido "React App"/CRA). **`public/robots.txt`:** comentário sobre Sitemap documentado. **`netlify.toml`:** cache `/assets/*` immutable 1 ano; `/images/*` 1 dia.
6. **Acessibilidade verificada:** `prefers-reduced-motion` (base.css), `:focus-visible`, `.skip-link` já existiam; as 12 `<img>` do código têm `alt` (verificado por parser).

**Descoberta (não é regressão):** `monthlyTexts.js` referencia `3_mes/1.jpg`, que **nunca existiu no repositório** — confirmado idêntico no commit base `06590f1`. Comportamento igual ao site original; não criado/inventado arquivo. **Ponto para decisão humana:** remover a referência ou fornecar a imagem.

**Auditoria de referências pós-Etapa 8:** as 83 refs de `monthlyTexts.js` (exceto a pré-existente acima), as 12 imagens de `writers.json` e `background.jpg` resolvem para arquivos existentes.

**Validação:** `npm run build` OK (402 ms); com `SITE_URL` de teste o sitemap gerou 6 rotas corretamente (artefato de teste removido). `dist/_redirects` intacto (`/* /index.html 200`). `npm audit`: 0 vulnerabilidades.

**Limitação:** sem Lighthouse/headless browser nesta sessão — métricas reais de LCP/CLS/TBT e scores exigem medição humana (sugestão: `npx lighthouse` ou Chrome DevTools no build de produção servido localmente).

## 2026-12-06 — ETAPA 10: TESTES AUTOMATIZADOS ✅

**Stack:** Vitest 4 (jsdom) + React Testing Library 16; setup em `src/setupTests.js` (mocks de `matchMedia`, `ResizeObserver`, `IntersectionObserver` — necessários porque Embla/carrosséis dependem deles). Config no bloco `test` de `vite.config.js`; script `npm test` (`vitest run`). `src/App.test.js` (CRA) substituído pelas suites em `src/__tests__/`.

**8 suites, 41 testes — 100% verdes (`npx vitest run`, 3,8 s):**
| Suite | Testes | Cobre |
|---|---|---|
| `routes.test.js` | 7 | As 6 rotas renderizam com H1 correto; fallback SPA |
| `menu.test.js` | 5 | Menu mobile: abrir/fechar, aria-expanded, aria-controls, foco, fechamento ao navegar |
| `writers-modal.test.js` | 7 | Abertura/fechamento (botão + Escape), fundo opaco (regressão do modal), foco |
| `textos-page.test.js` | 7 | Seleção de mês, ampliação de textos, contador "1 de N" |
| `fotos-lightbox.test.js` | 4 | Abertura/fechamento do lightbox, contador |
| `carousel.test.js` | 2 | Navegação dos carrosséis Embla |
| `data-integrity.test.js` | 5 | Integridade de writers.json/monthlyTexts.js; allowlist da única referência quebrada pré-existente (`3_mes/1.jpg`) |
| `assets-regression.test.js` | 4 | Regressão CRA→Vite: caminhos de imagens em public/ |

**Correções de acessibilidade feitas junto com os testes:**
- Home h1: as letras espaçadas ("B E M - V I N D O S(AS)!" em spans) faziam leitores de tela soletrarem cada letra. Corrigido com `aria-label="BEM - VINDOS(AS)!"` no `<h1>` + `aria-hidden` nos spans decorativos. O teste agora busca pelo nome acessível.
- Teste "fecha ao navegar" do menu: React Router v7 processa a mudança de rota em task posterior ao clique; asserção ajustada com `waitFor` (timing de teste, não bug do app — comportamento validado manualmente pelo usuário).

**Build de produção:** OK — index.js 306,95 kB (gzip 100,56), CSS 15,94 kB (gzip 3,90), 357 ms. `npm audit`: 0 vulnerabilidades.

**Playwright/E2E:** avaliado e **adiado deliberadamente** — exige download de browsers (~300 MB+) e o fluxo atual já valida comportamento em jsdom. Fica como evolução opcional documentada no FINAL_REPORT.

**CI GitHub Actions:** workflow `.github/workflows/ci.yml` avaliado — ver seção seguinte (local, sem push).

## 2026-12-06 — ETAPA 10 (CI) + DOCUMENTAÇÃO FINAL ✅

**CI:** `.github/workflows/ci.yml` criado (Node 20: `npm ci` → `npm test` → `npm run build` → `npm audit --omit=dev`). Commit `a5b9156`. Arquivo local — push/ativação remota é decisão do usuário.

**Docs finais:** `docs/ai-workspace/FINAL_REPORT.md` criado (resumo executivo, comparativo antes/depois, design, engenharia/qualidade, histórico de commits, pontos para validação humana, deploy Netlify). `README.md` reescrito (era o template genérico do CRA).

**Estado final verificado:** `npm test` e `npm run build` executados após as mudanças finais de docs (sem alteração de código-fonte nesta etapa).

## 2026-12-06 — NOVO LOGOTIPO (pedido do usuário) ✅

**Alteração:** substituído o logotipo `public/bannerkalunia.png` pelo novo arquivo fornecido pelo usuário (`logoprosite.png`, 2,0 MB, 2172×724). Otimizado com sharp: bordas transparentes removidas (`trim`), redimensionado para 1200px de largura e paleta quantizada — **123 kB** (economia de ~94% vs. original). Mesmo caminho/filename → nenhuma mudança de código (Header.js e Footer.js referenciam `bannerkalunia.png` via `process.env.PUBLIC_URL`).

**CSS:** `.logo` usa `height: clamp(72px, 12vw, 110px)` com `width: auto`; `.footer-logo` usa `height: 56px` — o novo aspect ratio (~2,9:1 vs. ~1,9:1 anterior) apenas alarga o logotipo renderizado, sem impacto de layout.

**Validação:** build OK (356 ms, index.js 306,95 kB / gzip 100,56); 41 testes verdes (8 suites). Sem push.

## 2026-12-06 — REVERSÃO AO LOGOTIPO ANTIGO (pedido do usuário) ✅

**Contexto:** após a troca do logotipo (commit `725e23b`, novo arquivo "logoprosite.png" quantizado, 123 kB), o usuário optou por **voltar ao logotipo antigo** ("Pode ser o antigo do git tanto faz").

**Ação:** restaurado o blob original de `public/bannerkalunia.png` a partir do Git (`HEAD~1`), md5 `84e493206948702f3b99502cfe0d17ae`, 74.681 bytes (1880×984, inclui a linha branca "Coletivo Literário Kalúnia" no topo). Verificado que o blob restaurado é byte a byte idêntico ao original. Nenhuma mudança de código (mesmo caminho/filename; Header.js e Footer.js inalterados). Arquivo temporário `oldlogo_tmp.png` removido da raiz.

**Validação:** 41 testes verdes (8 suites); build OK (index.js 306,95 kB / gzip 100,56; CSS 15,94 kB / gzip 3,90). Sem push.

## 2026-12-06 — REFINAMENTO VISUAL FINAL DA HOME (fase 1 do pedido de finalização) ✅

**Pedido do usuário:** ritmo visual editorial na Home (evitar monotonia de fundo creme), reformulação do hero, reorganização do grid de escritores, destaque para a seção de textos do mês, separação entre Eventos e Sobre, aproveitamento horizontal em monitores grandes.

**Alterações implementadas:**
- **Tokens** (`src/styles/tokens.css`): novos tokens de fundo de seção `--bg-section-hero`, `--bg-section-writers`, `--bg-section-wine`, `--bg-section-light`, `--bg-section-wine-deep` (decisões visuais centralizadas no Design System).
- **Home** (`src/App.js`): título "Boas-vindas!" (caixa normal, sem espaçamento entre letras), subtítulo "Literatura, cultura e comunidade em Atibaia e região."; seções em faixas full-bleed `home-band--{writers,wine,light,wine-deep}` (Escritores bege, Textos do mês vinho, Eventos claro, Sobre vinho profundo); `.home-split` removido (Eventos e Sobre agora em faixas próprias); ids de âncora preservados.
- **App.css**: `.titulo-home` com `letter-spacing: 0`, `line-height: tight` e filete dourado `::after`; `.home-tagline` sem centralização forçada (alinhamento herdado do hero); `.carousel-image` da Home escopado em `.home-hero-foto .carousel-image` (elimina colisão com `TextosPage.css`); grid `.home-writers` estável por breakpoint (2 → 3 ≥640px → 4 ≥900px → 6 ≥1280px, duas linhas equilibradas para os 12 escritores); `.home-eventos` 2 → 4 colunas ≥768px; overrides de tipografia/links dourados nas bandas escuras.
- **Carousel.css**: contador "N de M" reposicionado abaixo da fotografia e centralizado em todos os carrosséis (`flex-wrap` + `order: 3`), eliminando vazamento/assimetria e mantendo consistência.
- **Teste:** `routes.test.js` atualizado (`/BEM/i` → `/Boas-vindas/i`).

**Validação:** 41 testes verdes (8 suites); build OK (index.js 306,93 kB / gzip 100,53; CSS 17,36 kB / gzip 4,06). Sem push. Validação visual pendente do usuário.

## 2026-12-06 — FASE 2: VERIFICAÇÃO DE REGRESSÕES + AUDITORIA ✅

**Verificação de Content-Type no build de produção** (`vite preview`, portas 4173–4175):
- Rotas SPA (`/`, `/escritores`, `/textos`, `/sobre`, `/eventos`, `/fotos`) → 200 `text/html` (fallback SPA esperado; `_redirects` garante o mesmo no Netlify).
- `/robots.txt` → 200 `text/plain`.
- Imagens reais referenciadas pelo app → 200 com `Content-Type` correto (não HTML): `/bannerkalunia.png` → `image/png` (74,7 kB); `/images/writer1.jpg` → `image/jpeg`; `/images/textos/1_mes/1.webp` → `image/webp`; `/images/textos/2_mes/45.webp` → `image/webp`; `/images/textos/3_mes/21.jpg` → `image/jpeg`; `/images/eventos/13.jpg` → `image/jpeg`; `/images/fotos/foto1.jpg` e `foto29.jpg` → `image/jpeg`; `/images/background.jpg` → `image/jpeg`.
- Nota: caminhos de teste errôneos (`/images/escritores/1.webp`, `/images/textos/1_mes/1.jpg`) retornam HTML via fallback da SPA — exatamente a armadilha documentada; os caminhos **reais** usados pelo app são os validados acima e estão cobertos pelo teste de regressão `assets-regression.test.js`.
- `writers.json` referencia apenas `writer1.jpg`–`writer11.jpg` (11 arquivos únicos para 12 entradas; todas existem). A allowlist conhecida permanece: `3_mes/1.jpg`.

**Checklist de auditoria das tarefas anteriores:**

| Tarefa | Status | Evidência |
|---|---|---|
| Etapa 1 — baseline | Concluída | PROGRESS.md (entradas iniciais), ANALYSIS.md |
| Etapa 2 — CRA → Vite | Concluída | `vite.config.js` (plugin `craPublicUrl`, base `""`), build OK; regressão de imagens corrigida em `6685e37`/etapa seguinte |
| Etapa 3 — dependências | Concluída | `npm audit`: **0 vulnerabilidades**; react-alice-carousel substituído por carrossel próprio (`src/components/Carousel.js`) |
| Etapa 4 — duplicados | Concluída | limpeza documentada; testes verdes; imagens restauradas conforme commit base 06590f1 |
| Etapa 5 — build fora do Git + .gitignore | Concluída | `dist/` ignorado, histórico não reescrito |
| Etapa 6 — Design System | Concluída | `src/styles/tokens.css` (paleta, tipografia, espaçamentos, container fluidos 1440–1600 px, bandas full-bleed) |
| Etapa 7 — redesign (2 iterações) | Concluída (validação visual humana pendente) | commits de redesign; aprovação do usuário da 2ª iteração registrada |
| Etapa 8 — otimização de imagens | Parcial — **bloqueada até validação visual humana** | public/ 405 MB → 40 MB (commit `65d2247`); conversões WebP concluídas; novas otimizações ficam condicionadas à aprovação visual da Fase 1 |
| Etapa 9 — SEO/a11y/perf | Concluída | `lang="pt-BR"`, OG, Twitter Card, JSON-LD, GA (`G-8118SF6B32`), code splitting por rota (React.lazy), guard `overflow-x: clip` |
| Etapa 10 — testes + CI | Concluída (E2E Playwright adiado deliberadamente) | 8 suites / 41 testes verdes; `.github/workflows/ci.yml` local |
| Sitemap.xml | Parcial — depende de `SITE_URL` | emit-sitemap condicionado à env `SITE_URL` (não definida no Netlify; usuário deve definir para gerar o sitemap) |
| Documentação final | Concluída | FINAL_REPORT.md, README.md reescrito, este diário |

**Limitações de validação:** sem navegador automatizado nesta sessão — validação visual (cores, contrastes, quebras de linha, overflow em 320–3840 px) permanece pendente de inspeção humana pelo usuário.

**Estado pós-verificação:** npm audit 0 vulns; 41 testes verdes; build OK (index.js 306,93 kB / gzip 100,53; CSS 17,36 kB / gzip 4,06). Sem push.

## 2026-12-06 — FASE 3: E2E AUTOMATIZADO (Playwright) + AUDITORIA AXE-CORE ✅

**Contexto:** usuário reprovou a validação visual da Home (alinhamento horizontal das seções) e autorizou explicitamente Playwright, download de navegadores, screenshots automatizados, testes de overflow/centralização, axe-core e Lighthouse (se viável).

**Correção de contraste AA (causa raiz registrada):**
- **Problema:** axe-core reportava violação `color-contrast` (serious) em `.eyebrow` — dourado `--color-gold` (#b08a3e) sobre creme (#f5eee1) = 2,77:1, abaixo do mínimo AA de 4,5:1 para texto pequeno. Prejudica diretamente o público idoso.
- **Causa raiz:** o token dourado foi projetado para fundos escuros (bandas vinho); usá-lo como cor de texto sobre fundo claro viola AA.
- **Solução:** novo token `--color-gold-ink: #7d612c` (contraste 5,03:1 sobre creme) aplicado a `.eyebrow` em `base.css`. Preferiu-se corrigir a excluir a regra no axe.

**Suíte Playwright (nova):**
- `playwright.config.js` — testDir `e2e/`, chromium, workers 1, `webServer` executa `npm run build && vite preview --port 4173` (testa o artefato real de produção, não o dev server).
- `e2e/home.spec.js` — screenshots fullPage da Home em 9 larguras (320–3840 px, salvas em `test-results/screenshots/`), teste de overflow horizontal e de centralização de containers (tolerância 24 px) em cada largura, verificação real de imagens (`naturalWidth > 0`, não apenas HTTP 200), título "Boas-vindas!".
- `e2e/funcionalidades.spec.js` — 6 rotas sem erro de console, menu mobile, modal de escritores (abrir/Escape/restauração de foco), ampliação de textos literários (`image-zoom-button` → modal → Escape), carrosséis, lightbox, bloqueio de rolagem com modal aberto.
- `e2e/acessibilidade.spec.js` — axe-core (tags `wcag2a,wcag2aa,wcag22aa`) nas 6 rotas; falha em violações critical/serious; JSON de violações anexado ao relatório HTML; teste extra de `lang="pt-BR"`.
- `scripts/axe-audit.mjs` — diagnóstico avulso de acessibilidade (bug corrigido: `browser.newContext()` → `context.newPage()`).

**Correção de infraestrutura de testes:**
- O Vitest coletava os specs do Playwright (3 arquivos falhavam com "Playwright Test did not expect test()"). Solução: `test.include: ['src/**/*.{test,spec}.{js,jsx}']` no `vite.config.js` — as suítes agora são mutuamente exclusivas.
- `package.json`: devDependencies `@playwright/test` + `@axe-core/playwright`; scripts `test:e2e`, `test:e2e:headed`, `test:e2e:report`. `.gitignore`: `playwright-report/`, `test-results/`.

**Resultados (evidências reais, não estimativas):**
- Playwright: **48/48 verdes** (~77 s, chromium headless) — incluindo auditoria axe sem violações critical/serious nas 6 rotas.
- Vitest: **41/41 verdes** (8 suites).
- Screenshots de evidência anexados ao relatório (320/768/1440/3840 px).
- Lighthouse: não executado nesta sessão (sem Chrome/edge headless fora do Playwright para CLI lighthouse) — registrado como limitação; métricas LCP/CLS/TBT permanecem pendentes de medição.

**Pendências que dependem de validação humana:** aprovação visual da composição da Home; decisão sobre Etapa 8 (otimização adicional de imagens) — permanece bloqueada até aprovação.
