---
title: O diretório .claude/ e os escopos
description: O que vai em .claude/ do projeto e em ~/.claude do usuário, e o que deve ou não ir para o git.
ordem: 2
nivel: basico
fonte: https://code.claude.com/docs/pt/claude-directory
revisadoEm: 2026-11-28
resumo: "Existem duas pastas .claude: a do projeto (compartilhada com o time via git) e a do seu usuário em ~/.claude (só sua, vale para todos os projetos). As duas têm a mesma estrutura: settings, skills, agents, commands, rules e hooks."
checklist:
  - Diferenciar .claude/ do projeto e ~/.claude do usuário
  - Saber quais arquivos são pessoais e não devem ir para o git
  - Localizar onde ficam skills, subagentes, comandos e regras
flashcards:
  - p: Onde fica um subagente disponível em todos os seus projetos?
    r: Em ~/.claude/agents/<nome>.md.
  - p: Quais arquivos do projeto são pessoais?
    r: .claude/settings.local.json e CLAUDE.local.md.
  - p: Onde ficam os servidores MCP de escopo local e de usuário?
    r: Em ~/.claude.json, e não na pasta ~/.claude.
---

## Mapa

```text
meu-projeto/
├─ CLAUDE.md                  # instruções do time (git)
├─ CLAUDE.local.md            # suas instruções neste projeto (fora do git)
├─ .mcp.json                  # servidores MCP do projeto (git)
└─ .claude/
   ├─ settings.json           # permissões, hooks, env do time (git)
   ├─ settings.local.json     # seus ajustes neste projeto (fora do git)
   ├─ skills/<nome>/SKILL.md  # skills do projeto
   ├─ agents/<nome>.md        # subagentes
   ├─ commands/<nome>.md      # comandos /nome
   ├─ rules/*.md              # regras carregadas por caminho
   └─ hooks/                  # scripts chamados pelos hooks (convenção)

~/.claude/                    # tudo acima, valendo para todos os projetos
├─ CLAUDE.md
├─ settings.json
├─ skills/ agents/ commands/ rules/
└─ projects/ plans/ ...       # dados de sessão gerados pelo Claude Code
~/.claude.json                # estado do app e MCP de escopo local/usuário
```

## Projeto × usuário

| Pergunta | Projeto (`.claude/`) | Usuário (`~/.claude`) |
|---|---|---|
| Quem recebe? | Todo mundo que clona o repositório | Só você |
| Vale onde? | Só neste projeto | Em todos os projetos |
| Bom para | Padrões do time, hooks obrigatórios, skills do domínio | Preferências pessoais, skills de uso geral |

Regra prática: se o time **precisa** daquilo para trabalhar do mesmo jeito, vai no projeto. Se é gosto seu, vai no usuário ou nos arquivos `.local`.

## Arquivos pessoais e o git

- `.claude/settings.local.json`: quando o próprio Claude Code cria esse arquivo (por exemplo, ao você escolher "Sim, não perguntar de novo"), ele o adiciona ao **excludes global do git**. Se você criou na mão, adicione ao `.gitignore`.
- `CLAUDE.local.md`: sempre adicione ao `.gitignore` você mesmo.

O inspetor desta extensão (aba **Este projeto**) confere os dois casos, incluindo o excludes global.

## Dados de sessão

Em `~/.claude/projects/` ficam as transcrições das conversas, usadas por `/resume`. Elas podem conter trechos de código e saídas de comandos, então trate a pasta como sensível.

Próximo: [Settings e permissões](../configuracao/settings-e-permissoes.md).
