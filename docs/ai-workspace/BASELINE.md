# BASELINE — Métricas do estado atual (CRA)

Medido em 2026-12-06, branch `refactor-local-ai`, commit pré-migração (`1c9aab4` + baseline).
Objetivo: servir de linha de comparação para validar que a migração não regrediu nada.

## Ambiente

| Item | Valor |
|---|---|
| Node | v20.19.0 |
| npm | 10.8.2 |
| Sistema | Windows 10/11 (Git Bash) |

## Build (CRA `react-scripts` 5.0.1)

| Métrica | Valor |
|---|---|
| Tempo de build | **9 s** |
| `main.js` (gzip) | **78,96 kB** |
| CSS (gzip) | **3,81 kB** |
| Chunk lazy (gzip) | 1,77 kB |
| Vulnerabilidades npm audit | **96** (7 low, 46 moderate, 38 high, 5 critical) |
| Pacotes em node_modules | 885 (323 MB) |

Obs.: build CRA exige `C:\tmp` existir no Windows (bug do `temp-dir`/`os.tmpdir`).

## Repositório / assets

| Item | Tamanho |
|---|---|
| `public/` (servido no runtime) | **406 MB** (396 MB só em `images/`) |
| `build/` versionado no git | 409 MB |
| `src/` | 73 MB (27 MB de `bannerfundokalunia.png` duplicado) |
| Pack do git | ~316 MiB (fora do escopo, não reescrever) |

## Uso de `process.env.PUBLIC_URL` (10 ocorrências)

`src/App.js` (3), `src/components/EventosPage.js`, `FotosPage.js`, `Header.js`,
`TextosPage.js` (2), `WritersPage.js` (2). A migração para Vite resolve via
`define` em `vite.config.js` — nenhuma alteração de código-fonte necessária nesta etapa.

## Metas para a migração Vite

- Build mais rápido que 9 s e bundle inicial ≤ 79 kB gzip (espera-se melhoria).
- Zero vulnerabilidades críticas da cadeia CRA eliminadas (react-scripts removido).
- `npm run build` gera `dist/` funcional com as mesmas URLs públicas de imagens.
- `_redirects` (SPA no Netlify) preservado no output.