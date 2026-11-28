---
title: Modo headless, scripts e CI
description: Rodar o Claude Code sem interface com claude -p, com saída estruturada, ferramentas pré-aprovadas e cuidados de segurança.
ordem: 2
nivel: avancado
fonte: https://code.claude.com/docs/pt/headless
revisadoEm: 2026-11-28
resumo: "`claude -p \"tarefa\"` roda uma vez e imprime o resultado, ideal para scripts, cron e CI. Use --allowedTools para pré-aprovar ferramentas, --output-format json para ler o resultado num programa e --bare para não carregar hooks, MCP e CLAUDE.md do ambiente."
checklist:
  - Rodar uma tarefa com claude -p e ferramentas pré-aprovadas
  - Obter saída em JSON para processar num script
  - Explicar o risco de rodar -p num repositório de terceiros
  - Usar --bare em CI
flashcards:
  - p: O que o --bare desliga?
    r: A descoberta automática de hooks, skills, comandos, subagentes, plugins, MCP, auto memory e CLAUDE.md.
  - p: Por que -p num repositório desconhecido é arriscado?
    r: Sem --bare, ele roda os hooks e conecta os MCP do projeto sem perguntar, porque não existe diálogo de confiança no -p.
  - p: Como continuar a conversa anterior num script?
    r: Com --continue (a mais recente) ou --resume <id>.
---

## O básico

```bash
claude -p "Explique o que faz src/auth.ts"
```

Roda, imprime a resposta e sai. Também aceita entrada por pipe:

```bash
cat erro-build.txt | claude -p "Explique a causa raiz deste erro"
```

## Flags essenciais

| Flag | Para quê |
|---|---|
| `--allowedTools "Read,Edit,Bash(npm test *)"` | Pré-aprova ferramentas (sem pergunta, pois não há ninguém para responder) |
| `--output-format json` | Resultado em JSON, com custo estimado (`total_cost_usd`) |
| `--output-format stream-json` | Eventos em tempo real, um JSON por linha |
| `--permission-mode dontAsk` | Nega tudo o que não estiver pré-aprovado |
| `--continue` / `--resume <id>` | Continua uma conversa anterior |
| `--bare` | Inicia sem carregar hooks, MCP, plugins nem CLAUDE.md do ambiente |

## Exemplo em CI

```bash
claude --bare -p "Revise o diff desta branch e liste bugs prováveis" \
  --allowedTools "Read,Grep,Bash(git diff *)" \
  --output-format json > revisao.json
```

## Segurança

Sem `--bare`, uma execução `-p`:

- roda os **hooks** do `.claude/settings.json` do projeto;
- conecta os **servidores MCP** do `.mcp.json`;
- **não mostra** o diálogo de confiança nem pede aprovação por servidor.

Num repositório que você não controla (PRs de terceiros, forks), isso significa executar código de outra pessoa. **Em CI, use `--bare`** e passe explicitamente só o que precisa. A documentação oficial indica que o `--bare` vai virar o padrão do `-p` no futuro.

## Além da CLI

Para integrar em aplicações, o **Agent SDK** (Python e TypeScript) oferece o mesmo motor como biblioteca, com controle de ferramentas, permissões e streaming.
