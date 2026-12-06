# Coletivo Literário Kalúnia — Site

SPA do Coletivo Literário Kalúnia, construída com **React 19 + Vite 8 + React Router 7**, com Design System editorial próprio (paleta creme/vinho/bordô/dourado).

## Requisitos

- Node.js 20 (LTS) e npm 10+.

## Comandos

| Comando | Descrição |
|---|---|
| `npm ci` | Instala as dependências (lockfile versionado) |
| `npm run dev` | Servidor de desenvolvimento em `http://localhost:3000` |
| `npm test` | Testes automatizados (Vitest + React Testing Library) |
| `npm run test:watch` | Testes em modo watch |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |

## Rotas

`/` (Home) · `/escritores` · `/textos` · `/sobre` · `/eventos` · `/fotos`

A aplicação é uma SPA: o roteamento é resolvido no cliente. O Netlify usa `public/_redirects` (`/* /index.html 200`) — já incluído no build.

## Arquitetura

```
src/
  App.js                  # Home (única página não-lazy; é o LCP)
  components/             # Páginas, Header, Footer, Menu, Carousel
  data/                   # Conteúdo: writers.json, monthlyTexts.js, coletivo.js
  styles/                 # Design System (tokens de design centralizados)
  __tests__/              # 8 suites de testes (Vitest + RTL)
```

- **Design System:** tokens CSS em `src/styles/` (cores, tipografia, espaçamentos, containers fluidos, breakpoints). Não inventar novas fontes/cores fora dos tokens.
- **Imagens:** servidas de `public/` via URLs absolutas a partir da raiz (`/images/...`). O Vite resolve `process.env.PUBLIC_URL` por plugin de compatibilidade.
- **Conteúdo:** todos os textos literários, biografias e fotografias são originais do coletivo — não substituir por conteúdo de referências visuais.

## Testes

`npm test` executa 8 suites (rotas, menu mobile, modal de escritores, textos, lightbox, carrosséis, integridade de dados e regressão de assets). Testes de regressão conhecidos: URLs de imagens pós-CRA→Vite e fundo do modal dos escritores.

## Deploy (Netlify)

- Publish directory: `dist`
- Redirects SPA: incluídos via `public/_redirects`
- Variável opcional `SITE_URL`: quando definida, o build gera `sitemap.xml` com URLs canônicas.

## Documentação de refatoração

- [AGENTS.md](AGENTS.md) — regras para agentes de IA.
- [docs/ai-workspace/ANALYSIS.md](docs/ai-workspace/ANALYSIS.md) — diagnóstico inicial.
- [docs/ai-workspace/REFACTORING_PLAN.md](docs/ai-workspace/REFACTORING_PLAN.md) — plano por fases.
- [docs/ai-workspace/PROGRESS.md](docs/ai-workspace/PROGRESS.md) — diário de progresso.
- [docs/ai-workspace/FINAL_REPORT.md](docs/ai-workspace/FINAL_REPORT.md) — relatório final da modernização.