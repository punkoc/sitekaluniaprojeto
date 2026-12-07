# REFACTORING_PLAN — Plano de refatoração

Fases em etapas pequenas, cada uma com critérios de aceite. Nenhuma fase começa sem o registro anterior concluído em `PROGRESS.md`.

## Fase 0 — Governança e documentação (esta etapa)
- [x] Branch `refactor-local-ai` confirmada.
- [x] `AGENTS.md`, `ANALYSIS.md`, `REFACTORING_PLAN.md`, `PROGRESS.md` criados.
- Critério de aceite: documentos existem e refletem o estado real. ✅

## Fase 1 — Higiene do repositório (baixo risco)
- [ ] Remover arquivo-lixeiro `h origin mastergit push origin master` e `public/Nova pasta/`.
- [ ] Corrigir `package.json`: `name: "coletivo-kalunia-site"`, `author`, remover `homepage` hardcoded (deixar o Netlify configurar), mover `@testing-library/*` e Babel para `devDependencies`, deduplicar `@babel/plugin-proposal-private-property-in-object`.
- [ ] Reescrever `README.md` real (projeto, scripts, arquitetura, contribuição).
- [ ] Adicionar `build/` ao `.gitignore` e remover `build/` do versionamento (`git rm -r --cached build`) — **requer aprovação do usuário** por mexer no histórico remoto futuramente.
- Critério de aceite: `npm install` e `npm start` funcionam; nada de código-fonte muda visualmente.

## Fase 2 — Imagens e performance de assets (maior ganho)
- [ ] Inventariar e deduplicar imagens (`src/*.jpg`, `src/components/*.jpg` não são usados pelo código → remover após confirmação).
- [ ] Consolidar estrutura de `public/images/` (remover PNGs soltos na raiz, manter subpastas organizadas) — **cuidar para não quebrar `monthlyTexts.js` e `writers.json`**.
- [ ] Comprimir/otimizar as ~400 MB de imagens (redimensionar foto2/foto3/fotomeio que estão em ~3 MB cada; converter PNGs de texto para WebP/JPEG com fallback).
- [ ] Adicionar `loading="lazy"` e `decoding="async"` em listas longas (galeria, textos).
- [ ] Consolidar Google Fonts em 1–2 requisições com `preconnect`.
- Critério de aceite: peso público cai drasticamente; todas as 6 rotas exibem imagens idênticas.

## Fase 3 — Arquitetura frontend
- [ ] Migrar CRA → **Vite** (preservando conteúdo e URLs públicas; manter `_redirects`). Avaliar substituir `react-alice-carousel` (sem manutenção) por carrossel leve próprio ou alternativa mantida — decisão registrada em PROGRESS antes de agir.
- [ ] Code-splitting: `React.lazy` + `Suspense` por rota.
- [ ] Extrair `Home` de `App.js`; criar `src/pages/`; centralizar dados literários em `src/content/`.
- [ ] Corrigir padrão em `TextosPage` (estado derivado, remover `useEffect` desnecessário).
- [ ] Variáveis de tema CSS (`:root`) para cores/fontes compartilhadas.
- Critério de aceite: build mais rápido, bundle inicial menor, paridade visual e funcional nas 6 rotas.

## Fase 4 — Acessibilidade e SEO
- [ ] `lang="pt-BR"`, title/description melhores, Open Graph, canonical, JSON-LD.
- [ ] Modal de escritores acessível: `role="dialog"`, `aria-modal`, Esc, focus trap, restauração de foco.
- [ ] Cards de escritores com teclado (`button` ou role/tabindex).
- [ ] `aria-current` no menu; skip-link; hierarquia de headings (um H1 por página); alt texts descritivos.
- Critério de aceite: navegação completa por teclado; Lighthouse a11y/SEO ≥ 95 nas 6 rotas.

## Fase 5 — Qualidade e manutenção
- [ ] ESLint + Prettier versionados; scripts `lint`/`format`.
- [ ] Testes mínimos de fumaça (render das rotas, modal abre/fecha).
- [ ] Documentação final: README com arquitetura, CONTRIBUTING, e este workspace atualizado.

## Riscos e salvaguardas
- **Conteúdo literário é intocável**: qualquer mexida em textos/bios exige diff aprovado.
- **URLs públicas de imagens**: se o site já está no ar (coletivokalunia.netlify.app), não renomear caminhos de `public/` sem checar referências externas (redes sociais, etc.).
- Histórico git de 316 MiB não será reescrito (não é objetivo desta refatoração).