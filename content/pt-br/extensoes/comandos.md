---
title: Comandos (/nome)
description: Os comandos nativos mais úteis e como criar os seus em .claude/commands/.
ordem: 1
nivel: basico
fonte: https://code.claude.com/docs/pt/commands
revisadoEm: 2026-11-28
resumo: "Digite / na sessão para ver tudo o que existe. Os nativos cuidam de contexto (/clear, /compact, /context), configuração (/config, /permissions, /mcp, /hooks) e histórico (/resume, /rewind). Os seus são arquivos .md em .claude/commands/ e recebem argumentos via $ARGUMENTS."
templates: [command]
checklist:
  - Liberar contexto com /clear ou /compact sabendo a diferença
  - Voltar a um ponto anterior com /rewind
  - Criar um comando próprio que recebe argumentos
flashcards:
  - p: Qual a diferença entre /clear e /compact?
    r: /clear começa uma conversa nova, vazia. /compact resume a conversa atual para liberar espaço e continuar nela.
  - p: Como um comando próprio recebe o que você digita depois dele?
    r: Pela variável $ARGUMENTS no corpo do arquivo .md.
  - p: Quando preferir uma skill a um comando?
    r: Quando precisar de arquivos de apoio (scripts, modelos) ou quiser que o Claude use sozinho quando fizer sentido.
---

## Nativos que valem decorar

| Comando | Para quê |
|---|---|
| `/clear` | Conversa nova, contexto vazio |
| `/compact [foco]` | Resume a conversa para liberar contexto, opcionalmente com foco |
| `/context` | Mostra o que está ocupando o contexto |
| `/resume` | Retoma uma conversa anterior |
| `/rewind` | Volta conversa e/ou código a um ponto anterior (checkpoints) |
| `/init` | Gera o CLAUDE.md do projeto |
| `/memory` | Edita CLAUDE.md e a auto memory |
| `/permissions` | Regras de allow/ask/deny |
| `/config` | Interface de settings |
| `/model` | Troca de modelo |
| `/mcp` | Servidores MCP: status, login, reconectar |
| `/hooks` | Mostra os hooks configurados |
| `/agents` | Ajuda a criar e gerenciar subagentes |
| `/skills` | Lista as skills disponíveis |
| `/doctor` | Checkup de instalação e configuração |
| `/usage` | Custo da sessão e limites do plano |

A lista completa muda com frequência; digite `/` na sessão para ver a sua versão.

## Criar um comando seu

Um arquivo Markdown em `.claude/commands/` (projeto) ou `~/.claude/commands/` (usuário). O nome do arquivo vira o comando:

```markdown
---
description: Gera o changelog desde a última tag
argument-hint: [versão]
---

Gere o changelog da versão $ARGUMENTS:
1. Liste os commits desde a última tag com git log.
2. Agrupe em Novidades, Correções e Outros.
3. Escreva no topo do CHANGELOG.md.
```

Uso: `/changelog 1.4.0`.

- O frontmatter aceita os mesmos campos de uma skill, exceto `name` e `paths`.
- `allowed-tools` pré-aprova ferramentas durante a execução, por exemplo `allowed-tools: Bash(git log *)`.

## Comando ou skill?

Hoje os dois usam o mesmo mecanismo. Prefira uma [skill](skills.md) quando precisar de **arquivos de apoio** na mesma pasta, ou quando quiser que o Claude a use **sozinho** quando o pedido combinar com a descrição.
