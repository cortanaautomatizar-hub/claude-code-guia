---
title: Settings e permissões
description: Os arquivos de settings, quem vence quando há conflito e como escrever regras de allow, ask e deny.
ordem: 1
nivel: intermediario
fonte: https://code.claude.com/docs/pt/permissions
revisadoEm: 2026-11-28
resumo: "Permissões são regras `deny` → `ask` → `allow`, avaliadas nessa ordem: um deny sempre vence. Settings vêm de quatro níveis (organização > linha de comando > local > projeto > usuário), e listas como permissions.allow se somam entre os arquivos."
templates: [settings]
checklist:
  - Citar a ordem de precedência dos arquivos de settings
  - Escrever uma regra Bash com curinga no lugar certo
  - Bloquear a leitura de .env com uma regra deny
  - Escolher o modo de permissão adequado para cada situação
flashcards:
  - p: Em que ordem as regras de permissão são avaliadas?
    r: deny, depois ask, depois allow. A primeira que casar decide; um allow nunca abre exceção num deny.
  - p: O que Bash(git log *) permite?
    r: Qualquer comando git log, inclusive o git log puro. Não permite outros comandos git.
  - p: Qual modo é recomendado apenas para containers e VMs isolados?
    r: bypassPermissions, que libera tudo sem perguntar.
  - p: Se o user settings permite e o projeto nega, o que acontece?
    r: Fica bloqueado. Deny de qualquer escopo é avaliado antes de qualquer allow.
---

## Os arquivos

| Escopo | Arquivo | Para quê |
|---|---|---|
| Usuário | `~/.claude/settings.json` | Suas preferências em todos os projetos |
| Projeto | `.claude/settings.json` | Regras do time (commite) |
| Local | `.claude/settings.local.json` | Seus ajustes neste projeto (fora do git) |
| Organização | `managed-settings.json` / console | Políticas que ninguém sobrescreve |

**Precedência (maior primeiro):** organização → linha de comando → local → projeto → usuário.

**Listas se somam:** `permissions.allow` definido em dois arquivos vira uma lista só. Cada arquivo acrescenta regras sem apagar as dos outros.

> Use `"$schema": "https://json.schemastore.org/claude-code-settings.json"` no topo do arquivo para ter autocomplete e validação no VS Code. Esta extensão já associa o schema automaticamente.

## Regras de permissão

```json
{
  "permissions": {
    "allow": ["Bash(npm run *)", "Bash(git diff *)"],
    "ask":   ["Bash(git push *)"],
    "deny":  ["Read(./.env)", "Read(./secrets/**)"]
  }
}
```

- **Ordem:** `deny` → `ask` → `allow`. A primeira que casar decide, e a especificidade não muda essa ordem.
- **Curinga depois do subcomando:** `Bash(git log *)` limita a `git log`; `Bash(git *)` libera todo o git.
- **`*` no fim com espaço antes** também casa com o comando puro: `Bash(ls *)` casa com `ls`.
- **Arquivos sensíveis:** bloqueie com `Read(...)` no deny. O `.claudeignore` **não** tem efeito.

## Modos de permissão

Alterne durante a sessão com **Shift+Tab** (no VS Code, pelo indicador de modo).

| Modo | O que roda sem perguntar | Quando usar |
|---|---|---|
| `default` | Leituras e ações seguras | Código desconhecido, trabalho sensível |
| `acceptEdits` | Leituras, edições e comandos de arquivo comuns | Iterar em código que você está revisando |
| `plan` | Só leitura; propõe um plano antes de editar | Explorar e planejar antes de mudar |
| `auto` | Tudo, com checagens de segurança em segundo plano | Tarefas longas, menos interrupções |
| `dontAsk` | Só o que foi pré-aprovado; o resto é negado | CI e scripts travados |
| `bypassPermissions` | Tudo | **Só** em containers/VMs isolados |

Defina o padrão com `"defaultMode"` dentro de `permissions`, ou na linha de comando com `claude --permission-mode plan`.

## Ver e mudar

- `/permissions`: mostra e edita as regras por escopo.
- `/config`: interface de settings.
- `/status`: versão, modelo e conta.

Quer garantir um bloqueio que nenhuma permissão contorna? Use um [hook PreToolUse](../automacao/hooks.md): sair com código 2 bloqueia antes das regras de allow.
