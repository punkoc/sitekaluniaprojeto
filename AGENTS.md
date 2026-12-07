# AGENTS.md — Guia para Agentes de IA

Projeto: **Site do Coletivo Literário Kalúnia** (SPA em React/CRA).
Este arquivo define as regras de trabalho para qualquer agente de IA que operar neste repositório.

## Regras gerais

1. **Branch de trabalho:** todas as alterações acontecem exclusivamente na branch `refactor-local-ai`. Não criar commits em `master`/`main`.
2. **Aprovação humana:** não alterar código-fonte de produção sem aprovação explícita do usuário. Análise e documentação podem ser feitas livremente.
3. **Preservar:** identidade visual (cores, fontes, logos, imagens), conteúdos literários (textos, bios, títulos) e todas as funcionalidades existentes (rotas, carrosséis, modal de escritores).
4. **Passos pequenos:** trabalhar em etapas curtas e verificáveis, atualizando `docs/ai-workspace/PROGRESS.md` após cada etapa. Evitar grandes refatorações em bloco.
5. **Documentação sempre atualizada:** ao concluir uma etapa, registrar em `PROGRESS.md` (feito / pendente / decisões). Descobertas estruturais vão para `ANALYSIS.md`; o roadmap em `REFACTORING_PLAN.md`.

## Documentos de trabalho

| Documento | Propósito |
|---|---|
| `docs/ai-workspace/ANALYSIS.md` | Diagnóstico do estado atual (código, deps, assets) |
| `docs/ai-workspace/REFACTORING_PLAN.md` | Plano de refatoração em fases, com critérios de aceite |
| `docs/ai-workspace/PROGRESS.md` | Diário de progresso e decisões |

## Stack alvo (decidida na análise)

- **Build:** migrar de CRA (`react-scripts`, descontinuado) para **Vite**.
- **React 18** mantido; considerar Tipagem (TypeScript) apenas se aprovado.
- **react-alice-carousel:** avaliado como não mantido; plano B em `REFACTORING_PLAN.md` (Fase 3).
- **Estilo:** CSS global mantido no início (preservar identidade); modularização posterior e opt-in.

## Critérios mínimos por alteração de código

- Nenhuma rota existente pode quebrar: `/`, `/escritores`, `/textos`, `/sobre`, `/eventos`, `/fotos`.
- Imagens e textos do coletivo devem continuar idênticos em conteúdo.
- Toda alteração de dependência deve ser registrada em `PROGRESS.md` com justificativa.
- Acessibilidade: alt text, navegação por teclado e `lang` correto são pré-requisitos, não opcionais.