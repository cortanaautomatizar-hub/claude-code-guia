---
title: Instalação e primeira sessão
description: Como instalar no macOS, Linux e Windows (sem administrador) e o que fazer nos primeiros minutos.
ordem: 2
nivel: basico
fonte: https://code.claude.com/docs/pt/setup
revisadoEm: 2026-11-28
resumo: "Instale com um comando, sem precisar de administrador. A instalação nativa se atualiza sozinha. Depois rode `claude` dentro da pasta do projeto, faça login e comece pedindo uma explicação do código antes de pedir mudanças."
checklist:
  - Instalar o Claude Code e conferir com claude --version
  - Abrir uma sessão dentro de um projeto
  - Rodar /init para gerar um CLAUDE.md inicial
  - Saber qual comando de atualização usar conforme a forma de instalação
flashcards:
  - p: Preciso ser administrador para instalar no Windows?
    r: Não. O instalador roda no PowerShell ou no CMD como usuário comum.
  - p: Qual forma de instalação se atualiza sozinha?
    r: A nativa (script oficial). Homebrew e WinGet precisam de upgrade manual.
  - p: Para que serve o Git for Windows?
    r: Fornece o Git Bash, usado pela ferramenta Bash. Sem ele, o Claude Code usa o PowerShell.
---

## Requisitos

- macOS 13+, Windows 10 (1809+) ou Linux (Ubuntu 20.04+, Debian 10+, Alpine 3.19+).
- 4 GB de RAM e conexão com a internet.
- Uma conta Claude (assinatura) ou uma conta no Console da Anthropic.

## Instalar

**macOS, Linux ou WSL:**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Windows (PowerShell), sem precisar de administrador:**

```powershell
irm https://claude.ai/install.ps1 | iex
```

**Windows (Prompt de Comando/CMD):**

```bat
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

Abra um terminal novo e confira:

```bash
claude --version
```

> Se aparecer "comando não encontrado", a pasta de instalação ainda não está no PATH. Feche e abra o terminal; se continuar, siga o guia oficial de solução de problemas.

### Alternativas

| Método | Comando | Atualização |
|---|---|---|
| Nativo (recomendado) | script acima | automática, em segundo plano |
| Homebrew | `brew install --cask claude-code` | `brew upgrade claude-code` |
| WinGet | `winget install Anthropic.ClaudeCode` | `winget upgrade Anthropic.ClaudeCode` |

No Windows, o **Git for Windows** é opcional e recomendado: ele fornece o Git Bash, que a ferramenta Bash do Claude usa. Sem ele, os comandos rodam no PowerShell.

## Primeira sessão

```bash
cd meu-projeto
claude
```

Na primeira vez, ele pede login no navegador. Depois, um bom roteiro para os primeiros 10 minutos:

1. **Entender antes de mexer:** "me dê uma visão geral deste projeto e de como ele está organizado".
2. **Gerar a memória do projeto:** rode `/init`. Ele cria um [CLAUDE.md](../fundamentos/claude-md.md) com comandos e convenções que encontrou. Revise e corte o que for óbvio.
3. **Uma mudança pequena:** peça algo verificável ("adicione um teste para a função X e rode os testes").
4. **Revise o diff** antes de aceitar.

## Comandos úteis no início

| Comando | O que faz |
|---|---|
| `/help` | Lista os comandos disponíveis |
| `/init` | Cria o CLAUDE.md do projeto |
| `/doctor` | Diagnostica instalação, settings e CLAUDE.md |
| `/clear` | Começa uma conversa nova, com contexto vazio |
| `/usage` | Mostra custo e uso do plano |

Veja mais em [Comandos](../extensoes/comandos.md).
