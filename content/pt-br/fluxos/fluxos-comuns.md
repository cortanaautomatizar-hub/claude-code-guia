---
title: Fluxos de trabalho do dia a dia
description: Explorar código, planejar antes de editar, corrigir bugs, testes, PRs e sessões em paralelo.
ordem: 1
nivel: basico
fonte: https://code.claude.com/docs/pt/common-workflows
revisadoEm: 2026-11-28
resumo: "O ciclo que funciona: explorar → planejar (plan mode) → implementar → verificar → commitar. Dê ao Claude um jeito de checar o próprio trabalho (testes, build, lint) e peça o plano antes de mudanças grandes."
checklist:
  - Usar plan mode antes de uma mudança grande
  - Pedir uma correção de bug com passos de reprodução e critério de pronto
  - Referenciar arquivos com @ no prompt
  - Retomar uma conversa anterior
  - Saber quando usar /clear entre tarefas
flashcards:
  - p: Como entrar em plan mode?
    r: Shift+Tab até aparecer "plan mode on", ou iniciando com claude --permission-mode plan.
  - p: Qual a melhor forma de garantir qualidade numa tarefa?
    r: Dar um critério verificável, como testes, build ou lint, e pedir que o Claude rode antes de concluir.
  - p: Por que usar /clear entre tarefas diferentes?
    r: Contexto acumulado de outra tarefa atrapalha e custa mais. Começar limpo melhora o foco.
---

## O ciclo

1. **Explorar:** "leia o módulo de pagamentos e me explique o fluxo; ainda não mude nada".
2. **Planejar:** entre em plan mode (Shift+Tab) e peça um plano. Revise e ajuste.
3. **Implementar:** aprove o plano e acompanhe os diffs.
4. **Verificar:** "rode os testes e o lint; corrija o que falhar".
5. **Commitar:** "crie um commit com uma mensagem descritiva" ou "abra um PR".

## Receitas

**Entender um código novo**

```text
me dê uma visão geral da arquitetura deste projeto
onde é feita a autenticação? liste os arquivos envolvidos
```

**Corrigir um bug**: dê sintoma, reprodução e critério de pronto:

```text
ao salvar um pedido sem cliente, a API retorna 500.
reproduza com um teste, corrija a causa e confirme que o teste passa.
```

**Testes**

```text
encontre funções sem teste em src/utils e escreva testes cobrindo casos de borda
```

**Pull request**

```text
crie uma branch, commite as mudanças e abra um PR explicando o porquê
```

## Referenciar arquivos

Use `@` no prompt para incluir arquivos ou pastas: `revise @src/api/pedidos.ts`. É mais rápido que pedir para o Claude procurar.

## Contexto e histórico

- `/clear` entre tarefas não relacionadas.
- `/compact` quando a conversa ficar longa mas você quiser continuar nela.
- `/resume` ou `claude --continue` para retomar conversas.
- `/rewind` para desfazer conversa e/ou código até um ponto anterior.

## Em paralelo

- **[Subagentes](../extensoes/subagentes.md)** para pesquisa e revisão sem poluir o contexto principal.
- **Git worktrees** para rodar várias sessões, cada uma na sua cópia do repositório, sem conflito entre elas.

## Boas práticas

- Peça **uma coisa por vez** e com critério de pronto.
- Mude de ideia cedo: pressione **Esc** para interromper e corrigir o rumo.
- Transforme correções repetidas em regra no [CLAUDE.md](../fundamentos/claude-md.md), em [skill](../extensoes/skills.md) ou em [hook](../automacao/hooks.md).
