# ANALYSIS — Diagnóstico do estado atual

Data da análise: 2026-12-06 · Branch: `refactor-local-ai` · Commit base: `06590f1`

## 1. Stack atual

| Item | Estado atual | Observação |
|---|---|---|
| Bundler | `react-scripts` 5.0.1 (CRA) | CRA está **descontinuado** pela equipe oficial (sem manutenção desde 2023). Alvo de migração: Vite. |
| React | 18.2 | Atual, OK. |
| Roteamento | `react-router-dom` 6.11 | OK, mas routes não estão lazy-loaded. |
| Carrossel | `react-alice-carousel` 2.7.1 | Biblioteca **sem manutenção ativa**; usada em 3 telas. |
| Testes | `@testing-library/*` em `dependencies` | Devem estar em `devDependencies`; só existe `App.test.js` (template CRA). |
| Babel | `@babel/core`, `@babel/preset-react`, plugin `private-property-in-object` | Plugin declarado **duas vezes** (deps e devDeps) e `.babelrc` redundante com o preset do CRA. |
| Analytics | gtag inline no `index.html` (G-8118SF6B32) | OK, manter funcionando. |
| Deploy | Netlify (`homepage` no package.json + `_redirects` + `.netlify` ignorado) | Homepage hardcoded para URL de produção no package.json. |

### Estado pós-refatoração (etapas 2–5 + etapa 3 concluídas)

| Item | Antes | Depois |
|---|---|---|
| Bundler | `react-scripts` 5.0.1 (CRA, descontinuado) | **Vite 8.4.1** (`vite build` ~1,3 s; JSX em `.js` via plugin customizado `jsx-in-js`/oxc) |
| React | 18.2 | **19.3** (sem APIs legadas; tradeoff: JS gzip 76,6→100,0 kB, mitigar com code splitting na etapa 9) |
| Roteamento | `react-router-dom` 6.11 | **7.18** (API compatível v6) |
| Carrossel | `react-alice-carousel` 2.7.1 | **embla-carousel-react** (componente compartilhado `src/components/Carousel.js`) |
| Testes | testing-library em `dependencies` | devDependencies, versões atuais (RTL 16, jest-dom 6, user-event 14); suíte real entra na etapa 10 |
| Vulnerabilidades | 96 (5 critical) | **0** (`npm audit`) |
| Duplicados/lixo | ~68 MB + `build/` versionado | removidos (etapas 4–5) |

## 2. package.json — problemas encontrados

- `name: "frontend"`, `author` vazio, descrição genérica → metadados incorretos.
- `homepage` de produção dentro do package.json (duplica responsabilidade do deploy Netlify).
- Dependências de teste em produção; Babel duplicado entre deps/devDeps.
- Sem script de lint/format; sem engines; sem packageManager.
- `web-vitals` presente mas `reportWebVitals` não faz nada (apenas chamado, no-op por padrão).

## 3. Estrutura de diretórios

```
src/
  App.js               → Router + rotas + página Home inline
  App.css / index.css
  components/           → 6 páginas (Header, Menu, Writers, Textos, Sobre, Eventos, Fotos)
  data/                 → monthlyTexts.js, writers.json (12 escritores)
  images/               → background.jpg, writer1-3.jpg  ← DUPLICAM public/
public/
  *.jpg/png grandes     → foto2/foto3/fotomeio ~3 MB cada!
  images/                → PNGs soltos (1..45.png) + subpastas fotos/, eventos/, textos/
  Nova pasta/            → lixeira com favicons duplicados
  index.html             → lang="en", meta description duplicada, 8 links de Google Fonts
build/ (409 MB)          → commitado no git!
h origin mastergit push… → arquivo lixeiro criado por comando digitado errado na raiz
.git pack size: ~316 MiB  → histórico-inchado por binários/build
```

## 4. Duplicações

1. **Imagens duplicadas em 3 lugares:** `src/*.jpg|png` (foto2, foto3, fotomeio, bannerfundokalunia, fundo..., writer1-3), `src/components/*.jpg|png` (mesmas imagens) e `public/`. Nenhuma delas em `src` é importada pelo código (CRA só serve `public/` e imports relativos).
2. **`public/images/`** tem PNGs numerados soltos na raiz E subpastas organizadas (`fotos/`, `eventos/`, `textos/`) — estrutura antiga flat convivendo com a nova.
3. **`public/Nova pasta/`** — favicons duplicados, lixo.
4. **`build/` versionado** — 409 MB no working tree; infla o repositório.
5. **Meta description duplicada** no `index.html`; **8 tags `<link>` de fontes** que podem ser consolidadas em 1–2 requisições.
6. Arquivo-lixeiro na raiz: `h origin mastergit push origin master`.

## 5. Performance

- **Imagens não otimizadas:** foto2.jpg (3.0 MB), foto3.jpg (2.7 MB), fotomeio.jpg (3.2 MB), fundofundo.png (1.0 MB), PNGs de textos ~2 MB cada (dezenas de arquivos). Total público ≈ 400 MB. É o maior problema de performance.
- Sem `loading="lazy"`/`decoding="async"` em `<img>`.
- Sem code-splitting (todas as páginas no bundle inicial).
- Fontes via 8 requisições Google Fonts, sem `preconnect` e sem `font-display` controlado.
- `AliceCarousel` importado diretamente (não lazy).

## 6. Acessibilidade (problemas concretos)

- `<html lang="en">` — conteúdo é todo em português.
- Alt texts genéricos/ausentes: "Foto 1", "Foto 2" no carrossel da Home; "Foto N" na galeria; logo com alt="Logo" (deveria ser "Logo do Coletivo Literário Kalúnia").
- **Modal de escritores:** overlay é `div` com `onClick` — sem teclado (Esc), sem foco preso, sem `role="dialog"`/`aria-modal`, sem restauração de foco.
- **Cards de escritores:** `div` clicável sem `role="button"`/tabindex/Enter-Espaço.
- Menu: sem `aria-current="page"` no link ativo; sem indicação de skip-link.
- Carrosséis: sem navegação por teclado anunciada; `aria-live` ausente para troca de mês em Textos.
- Hierarchy: Home usa `<h1>` e Header também usa `<h1>` (dois H1 por página).

## 7. SEO

- `lang="en"`, title genérico ("Site Coletivo Kalúnia"), sem Open Graph/Twitter cards, sem canonical, sem dados estruturados (JSON-LD para organização/Eventos).
- `robots.txt` permissivo OK; `_redirects` OK para SPA.
- Meta keywords (ignorado por buscadores, inofensivo).
- Conteúdo literário renderizado client-side (CSR) — aceitável, mas sem prerender/social preview.

## 8. Conteúdo e dados

- `writers.json`: 12 escritores, campos `name`, `image`, `bio` (HTML injetado via `dangerouslySetInnerHTML` — avaliar sanitização/transformar em JSX/markdown).
- `monthlyTexts.js`: 3 meses com listas de imagens; mês 2 pula "26.png" na lista (verificar se arquivo existe — pode ser bug de dados ou intencional).
- Textos literários embutidos em JS/JSX (SobrePage com texto longo hardcoded) — mover para camada de conteúdo.

## 9. Arquitetura / código

- Sem PropTypes ou TypeScript; sem alias de import; sem ESLint customizado além do preset CRA.
- `Home` definida dentro de `App.js`; lógica de dados misturada com view em todos os componentes.
- `TextosPage` usa padrão `useEffect` + `setState` derivável (estado derivado direto do `selectedMonth` elimina o efeito).
- CSS por componente sem convenção de nomes (bem-like) e sem variáveis de tema compartilhadas (cores das fontes repetidas em vários arquivos).
- Sem CI, sem testes significativos, sem README real (README atual é template CRA).