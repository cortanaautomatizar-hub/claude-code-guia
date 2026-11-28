---
title: O que é o Claude Code
description: Um agente de programação que lê o projeto, edita arquivos e roda comandos com a sua permissão.
ordem: 1
nivel: basico
fonte: https://code.claude.com/docs/pt/overview
revisadoEm: 2026-11-28
resumo: "O Claude Code é um agente: você descreve o objetivo, ele investiga o código, propõe e executa mudanças, roda testes e abre PRs. Você controla o que ele pode fazer com permissões, e ensina o jeito do projeto com CLAUDE.md, skills e hooks."
checklist:
  - Explicar a diferença entre um chat de IA e um agente de programação
  - Citar as superfícies onde o Claude Code roda
  - Dizer quais arquivos personalizam o comportamento dele
  - Saber o que é preciso para usar (assinatura ou conta do Console)
flashcards:
  - p: O que diferencia o Claude Code de um chat comum?
    r: Ele age no seu ambiente. Lê arquivos, edita, executa comandos e usa ferramentas, sempre dentro das permissões que você define.
  - p: As configurações valem em todas as superfícies (terminal, IDE, desktop, web)?
    r: Sim. Todas usam o mesmo mecanismo, então CLAUDE.md, settings, skills e servidores MCP funcionam igual.
  - p: Dá para o Claude Code trabalhar sem você estar na frente do computador?
    r: Sim. Ele roda tarefas agendadas e sessões na nuvem, e você acompanha pelo navegador ou pelo celular.
---

## Em uma frase

Um **agente de programação**: você atribui uma tarefa (corrigir um bug, criar testes, migrar uma API) e ele planeja, lê o código necessário, faz as alterações, roda os comandos de verificação e mostra o resultado para você revisar.

## O que ele faz bem

- **Tarefas repetitivas:** testes, lint, atualização de dependências, resolução de conflitos de merge.
- **Recursos e bugs a partir de linguagem natural:** você descreve, ele investiga e implementa.
- **Git nativo:** cria commits, branches e pull requests.
- **Integrações:** conecta-se a ferramentas externas (GitHub, bancos, Figma, Slack…) via [MCP](../extensoes/mcp.md).
- **Paralelismo:** delega partes do trabalho para [subagentes](../extensoes/subagentes.md) com contexto próprio.
- **Automação:** roda sem interface em scripts e CI no [modo headless](../automacao/headless.md).
- **Tarefas agendadas:** executa trabalhos recorrentes (revisar PRs de manhã, checar dependências toda semana) no app de desktop ou na nuvem. Veja [tarefas agendadas](../automacao/tarefas-agendadas.md).

## Onde roda

| Superfície | Quando usar |
|---|---|
| Terminal (CLI) | Integração mais completa, funciona com qualquer ferramenta de linha de comando |
| VS Code / JetBrains | Edição com diffs lado a lado dentro do editor |
| App de desktop | Interface gráfica, sem precisar do terminal |
| Web e celular | Sessões na nuvem sem instalar nada, e acompanhamento pelo app do Claude no iOS e no Android |

Todas compartilham o mesmo motor. Por isso o que você configura em uma vale nas outras. Uma sessão também pode mudar de superfície: começar na nuvem e continuar no terminal, ou controlar pelo celular uma sessão do seu computador. Veja [trabalho remoto e na nuvem](../fluxos/trabalho-remoto.md).

Além dessas, há integrações para fluxos específicos: **GitHub Actions e GitLab CI/CD** (revisão e tarefas no pipeline), **Slack** (pedidos a partir de uma conversa, nos planos Team e Enterprise), **Chrome** (depurar uma aplicação web aberta no navegador) e o **Agent SDK** (para construir seus próprios agentes sobre o mesmo motor).

## O que você precisa

Uma assinatura do Claude ou uma conta no Anthropic Console. O terminal e as extensões de IDE também aceitam provedores de nuvem terceiros. Os planos e preços estão na página oficial de preços. A instalação está no [próximo tópico](instalacao.md).

## Como você personaliza

| Peça | Para quê | Tópico |
|---|---|---|
| `CLAUDE.md` | Instruções permanentes do projeto (ele também guarda aprendizados sozinho, na memória automática) | [CLAUDE.md e memória](../fundamentos/claude-md.md) |
| `settings.json` | Permissões, variáveis de ambiente, preferências | [Settings e permissões](../configuracao/settings-e-permissoes.md) |
| Skills | Receitas reutilizáveis | [Skills](../extensoes/skills.md) |
| Hooks | Ações automáticas e garantidas em eventos | [Hooks](../automacao/hooks.md) |
| MCP | Acesso a ferramentas e dados externos | [MCP](../extensoes/mcp.md) |
| Subagentes | Assistentes especializados com contexto próprio | [Subagentes](../extensoes/subagentes.md) |
| Plugins | Pacotes prontos com várias dessas peças, instalados de um marketplace | [Plugins](../extensoes/plugins.md) |

## Seu papel

Você atua como **arquiteto e revisor**: define o objetivo, aprova o plano, decide o que o agente pode fazer sozinho e revisa o resultado. Quanto mais claro o objetivo e o critério de pronto ("os testes passam", "o build não quebra"), melhor o resultado.

Próximo passo: [instalar e abrir a primeira sessão](instalacao.md).
