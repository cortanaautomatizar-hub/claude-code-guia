---
nome: Superpowers
tipo: plugin
categoria: fluxo
resumo: "Biblioteca de skills que impõe um método de trabalho: brainstorming, plano escrito, TDD, revisão e verificação antes de dar a tarefa como pronta."
fonte: https://github.com/obra/superpowers
oficial: false
instalacao: "/plugin install superpowers@claude-plugins-official"
topicos: [extensoes/plugins, extensoes/skills, fluxos/fluxos-comuns, automacao/hooks]
tags: [tdd, planejamento, debugging, code-review, worktrees]
status: ativo
adicionadoEm: 2026-11-28
revisadoEm: 2026-11-28
---

## Quando usar

Quando você quer que o Claude siga sempre o mesmo processo em tarefas de código: entender o pedido, escrever o plano, implementar com testes primeiro e conferir o resultado antes de encerrar. Ajuda mais em features médias e em bugs difíceis do que em ajustes de uma linha.

## Cuidados

- As skills se ativam sozinhas e o fluxo é rígido de propósito: em tarefas pequenas ele pode gastar mais tokens do que o necessário.
- Instala um hook de início de sessão que injeta as instruções em toda conversa.
- O companheiro visual do brainstorming carrega uma imagem do site do autor. Para desligar, use `SUPERPOWERS_DISABLE_TELEMETRY`.
- É de terceiros (licença MIT), distribuído pelo marketplace oficial de plugins. Leia os scripts e hooks do repositório antes de usar em máquina corporativa.
