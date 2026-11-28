---
title: Subagentes
description: Especialistas com contexto, ferramentas e prompt próprios para delegar pesquisa, revisão e tarefas paralelas.
ordem: 3
nivel: intermediario
fonte: https://code.claude.com/docs/pt/sub-agents
revisadoEm: 2026-11-28
resumo: "Um subagente é outro Claude com janela de contexto própria. Você define em .claude/agents/<nome>.md: name e description (obrigatórios), ferramentas permitidas e o prompt de sistema. Ele protege o contexto principal: faz a busca pesada e devolve só o resumo."
templates: [agent]
checklist:
  - Explicar por que subagentes economizam contexto
  - Criar um subagente com ferramentas restritas
  - Saber os erros de frontmatter que fazem o arquivo ser ignorado
flashcards:
  - p: Quais campos são obrigatórios num subagente?
    r: name e description. Sem eles, o arquivo é ignorado.
  - p: O name de um subagente pode conter ":"?
    r: Não. ":" é reservado para subagentes de plugins (plugin:nome).
  - p: O que tools faz quando omitido?
    r: O subagente herda todas as ferramentas disponíveis.
---

## Por que usar

- **Contexto limpo:** a investigação (dezenas de arquivos lidos) acontece no contexto do subagente; volta só a conclusão.
- **Especialização:** prompt e ferramentas sob medida, por exemplo um revisor que só lê.
- **Paralelismo:** vários subagentes podem trabalhar ao mesmo tempo.

O Claude delega sozinho quando a `description` combina com a tarefa, ou você pede explicitamente: "use o subagente revisor para…".

## Arquivo

`.claude/agents/revisor.md` (projeto) ou `~/.claude/agents/revisor.md` (usuário):

```markdown
---
name: revisor
description: Revisa código recém-alterado buscando bugs e falta de testes. Use após mudanças significativas.
tools: Read, Grep, Glob, Bash
model: sonnet
---

Você é um revisor sênior. Ao ser acionado:
1. Rode git diff para ver o que mudou.
2. Leia só os arquivos alterados e o necessário ao redor.
3. Liste problemas por severidade, com arquivo:linha e sugestão.
Não edite arquivos.
```

## Campos úteis

| Campo | Para quê |
|---|---|
| `name` | **Obrigatório.** Identificador, sem `:` e sem começar com `-` |
| `description` | **Obrigatório.** Quando delegar para ele |
| `tools` / `disallowedTools` | Lista de ferramentas permitidas ou negadas |
| `model` | `sonnet`, `opus`, `haiku`, um ID completo ou `inherit` |
| `permissionMode` | Modo de permissão do subagente |
| `skills` | Skills pré-carregadas no contexto dele |
| `mcpServers` | Servidores MCP só para ele |
| `isolation: worktree` | Trabalha numa cópia isolada do repositório |
| `maxTurns` | Limite de turnos |

Os campos de várias palavras usam **camelCase** (`maxTurns`, `disallowedTools`), diferente das skills, que usam hífen.

## Quando o arquivo é ignorado

O Claude Code pula o subagente, sem aviso na tela, quando:

- falta `name`;
- tem `name` mas falta `description`;
- o `---` de abertura não está na primeira linha;
- o `name` começa com `-`, contém `:` ou passa de 256 caracteres;
- o YAML não é válido.

O inspetor desta extensão aponta todos esses casos na aba **Problemas**.
