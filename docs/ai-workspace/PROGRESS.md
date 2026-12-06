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