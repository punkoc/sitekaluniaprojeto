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