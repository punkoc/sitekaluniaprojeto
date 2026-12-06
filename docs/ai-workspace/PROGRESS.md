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