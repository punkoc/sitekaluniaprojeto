# Relatório Final — Modernização do Site do Coletivo Literário Kalúnia

Data: 2026-12-06 · Branch: `refactor-local-ai` · Escopo: refatoração completa local (sem push, sem publicação).

## 1. Resumo executivo

**Objetivos:** modernizar arquitetura, performance, acessibilidade, SEO; revisar dependências obsoletas; melhorar responsividade; eliminar duplicações; documentar.

**Problemas identificados na aplicação original:**
- CRA (`react-scripts` 5.0.1) descontinuado; build lento (~9 s); 885 pacotes (323 MB); **96 vulnerabilidades** no `npm audit` (7 low, 46 moderate, 38 high, 5 critical).
- `public/` com **405 MB** de imagens sem otimização; `build/` versionado no git (409 MB); duplicatas de imagens (ex.: 27 MB de `bannerfundokalunia.png`).
- Dependências obsoletas: React 18, react-router-dom 6, react-alice-carousel (não mantido), web-vitals 2 (API antiga `getFID`).
- Sem testes meaningful, sem SEO por rota, acessibilidade parcial.

**Soluções implementadas:** migração completa para Vite 8; atualização controlada de todas as dependências (React 19, React Router 7, Embla Carousel); Design System com tokens editoriais; redesign em duas iterações (aprovadas pelo usuário); otimização de imagens (−90,2%); SEO/a11y/performance (etapas 9); 8 suites de testes com 41 testes verdes; workflow de CI local.

**Resultados mensuráveis:** build 9 s → ~0,4 s; vulnerabilidades 96 → 0; `public/` 405 MB → 39,8 MB; 41 testes automatizados verdes.

## 2. Comparativo técnico antes × depois

| Item | Antes (base `06590f1`) | Depois |
|---|---|---|
| Bundler | CRA / react-scripts 5.0.1 | **Vite 8.4.1** (oxc) + plugins `craPublicUrl`, `jsxInJs`, `emitSitemap` |
| React | 18.2 | **19.3.1** |
| Roteamento | react-router-dom 6.11 | **7.18.7** (corrige XSS/open redirect do @remix-run/router) |
| Carrossel | react-alice-carousel 2.7 (não mantido) | **embla-carousel-react 8.6** (mais leve, acessível, mantido) |
| Métricas | web-vitals 2 (`getFID`) | **web-vitals 6** (`onINP`) |
| Testes | 1 teste CRA padrão | **Vitest 4 + RTL 16 + jsdom** — 8 suites, 41 testes |
| Tempo de build | ~9 s | **~0,4 s** |
| JS inicial (gzip) | 78,96 kB (main.js) | **100,56 kB** (index.js) — ver §4.6 |
| CSS (gzip) | 3,81 kB | **3,90 kB** |
| Vulnerabilidades (`npm audit`) | 96 | **0** |
| `public/` | 405,2 MB | **39,8 MB (−90,2%)** |
| `build/` no git | 409 MB versionado | desversionado; gitignore atualizado (histórico não reescrito) |
| node_modules | 885 pacotes / 323 MB | reduzido (react-scripts e cadeia babel removidos) |

## 3. Design

- **Design System** (`src/styles/tokens.css` e derivados): paleta creme/vinho/bordô/dourado, tipografia editorial, espaçamentos, sombras, bordas, breakpoints e transições centralizados em tokens CSS.
- **Tokens de layout fluido** (aproveitamento horizontal): `--container-max: min(90vw, 100rem)` (1600px), `--container-wide`, `--container-reading: 66ch` para textos longos e biografias.
- **Duas iterações de redesign**, ambas aprovadas pelo usuário: (1) identidade de revista literária; (2) iteração mais ousada — cabeçalho compacto, menu mobile recolhível acessível, home como revista, cards de escritores ampliados, galeria em grid com lightbox acessível, rodapé consistente.
- **Hero da Home** em grid de duas colunas ≥1024px (texto à esquerda, fotografia à direita); mobile em coluna única; fotografias sem distorção (`object-fit`).
- Conteúdos 100% preservados: biografias, textos literários, fotografias originais; nada de conteúdo fictício das referências.

## 4. Engenharia e qualidade

### 4.1 Estratégia
Refatoração incremental em 10 etapas aprovadas pelo usuário, cada uma com commit pequeno e documentação em `PROGRESS.md`.

### 4.2 Decisões arquiteturais
- Vite no lugar de CRA, com plugin de compatibilidade para `process.env.PUBLIC_URL` (evitou tocar 10 ocorrências no código).
- JSX em arquivos `.js` mantido (plugin `jsxInJs`) — sem TypeScript, para evitar mudança irreversível de escala.
- Home não-lazy (LCP); demais 5 rotas com `React.lazy` + `Suspense` (code splitting por rota).
- `embla-carousel-react` no lugar de react-alice-carousel (alternativa mais leve, acessível e mantida — substituição autorizada pelo usuário).
- React Router 6→7 major avaliado: risco baixo (uso restrito a BrowserRouter/Routes/Route/Link) e corrige vulnerabilidade de segurança.

### 4.3 Regressões identificadas durante a validação humana
1. **Imagens quebradas após migração CRA→Vite** — causa raiz: `process.env.PUBLIC_URL` não existe no Vite (gerava URLs protocolo-relativas inválidas). Corrigido com plugin de transform + strings vazias; suite `assets-regression.test.js` é a rede de proteção. Usuário confirmou a correção visualmente.
2. **Modal dos escritores com fundo transparente** — corrigido (fundo creme opaco, overlay próprio, focus trap, Escape, trava de rolagem); suite `writers-modal.test.js` cobre a regressão.
3. `3_mes/1.jpg` já vinha quebrado desde a base `06590f1` — **decisão humana pendente**: fornecer a imagem ou remover a referência (allowlist documentada no teste de integridade).

### 4.4 Testes automatizados (`npm test`)
8 suites / 41 testes, 100% verdes (Vitest + RTL, jsdom): rotas (6), menu mobile, modal de escritores (fundo opaco, Escape, foco), textos (mês, ampliação, contador "1 de N"), lightbox de fotos, carrosséis Embla, integridade de dados (writers.json/monthlyTexts.js) e regressão de assets.

**E2E/Playwright:** avaliado e adiado deliberadamente (download de browsers ~300 MB+; jsdom já cobre o comportamento crítico). Evolução opcional.

**CI:** `.github/workflows/ci.yml` criado localmente (Node 20: `npm ci` → testes → build → audit). **Não foi enviado ao remoto — push é decisão do usuário.**

### 4.5 Acessibilidade / SEO (etapa 9)
`lang="pt-BR"`; metadados por rota (title/description); Open Graph + Twitter Cards; JSON-LD (Organization); robots.txt; sitemap.xml gerado por plugin quando `SITE_URL`/`URL` definida (domínio não inventado); skip link; foco visível; labels em modais/lightbox/carrosséis; movimento reduzido respeitado; `loading="lazy"`/`decoding="async"` em imagens fora da dobra; dimensões/proporções contra CLS.

### 4.6 Honestidade métrica
- **JS inicial (gzip) ficou maior que o baseline CRA** (100,56 kB vs 78,96 kB): React 19 + React Router 7 são maiores que a cadeia antiga. O ganho real está em build (−96%), 0 vulnerabilidades e manutenção. Redução adicional é possível (ex.: avaliar manualChunks) mas não priorizada.
- **Lighthouse não foi executado** (sem Chrome headless nesta sessão) — nenhuma métrica de LCP/CLS/TBT foi inventada.
- **Validação visual humana pendente** — ver §6.

## 5. Histórico de commits

Ver `git log 06590f1..HEAD` — 30 commits pequenos e descritivos. Principais:
`1c9aab4` docs fase 0 · `c3f2b91` baseline CRA · `1e643b3` migração Vite · `330dd69` duplicatas · `acaa1ba` desversiona build/ · `8d34bd6` router 7 · `edc28ad` web-vitals 6 · `819600e` embla · `c889564`/`eddbb67` React 19 + Vite 8 · `662ffdb` design system · `c35b66d` redesign 1ª iteração · `4fc48cd`/`15e077e` correção PUBLIC_URL · `ba12d9f`/`2072708`/`ea50382`/`c494f23` redesign 2ª iteração · `ed3a6a4` correção modal · `3ff21fb` contadores "1 de N" + lightbox textos · `1d63889` containers fluidos/hero 2 colunas · `65d2247` otimização de imagens · `4121e61` fix extensões · `727fa91` SEO/a11y/perf · `9c33bdc`/`b72219d` testes · `02dd086`/`56ff299` a11y/UX · `a5b9156` CI.

## 6. Pontos que precisam de validação humana

1. **Validação visual** nas larguras 320/375/425/768/1024/1440/1920/2560 px (não foi realizada verificação visual automatizada nesta sessão).
2. **Lighthouse** no build de produção servido localmente (perf/a11y/SEO/best-practices, LCP/CLS/TBT/FCP) — não medido aqui.
3. **`3_mes/1.jpg` quebrado** (já existia na base): fornecer a imagem real ou autorizar remoção da referência.
4. **Domínio do sitemap**: definir `SITE_URL` no Netlify para gerar `sitemap.xml` com URL canônica correta.
5. Push do branch e publicação no Netlify — fora do escopo autorizado.

## 7. Deploy (Netlify)

- **Instalação:** `npm ci` (Node 20).
- **Dev:** `npm run dev` (porta 3000).
- **Testes:** `npm test` (Vitest).
- **Build:** `npm run build` → `dist/`.
- **Netlify:** publish dir `dist`; SPA redirects já em `public/_redirects` (`/* /index.html 200`) — confirmado presente no output. `netlify.toml` preservado.
- **GA:** integração `G-8118SF6B32` preservada.
- **Antes de publicar:** validar itens do §6.