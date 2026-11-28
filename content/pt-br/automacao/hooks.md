---
title: Hooks
description: Comandos que rodam automaticamente em eventos do Claude Code, para formatar, validar, bloquear e notificar.
ordem: 1
nivel: intermediario
fonte: https://code.claude.com/docs/pt/hooks-guide
revisadoEm: 2026-11-28
resumo: "Hooks são a parte determinística: o que precisa acontecer sempre, e não 'se o Claude lembrar'. Você configura em settings.json, por exemplo PreToolUse com matcher Edit|Write rodando um script. O script lê o evento em JSON no stdin; sair com código 2 bloqueia a ação."
templates: [hook-proteger-arquivos]
checklist:
  - Explicar quando usar hook em vez de instrução no CLAUDE.md
  - Configurar um hook PreToolUse com matcher
  - Bloquear uma ação com exit code 2 e mensagem no stderr
  - Referenciar scripts com ${CLAUDE_PROJECT_DIR}
  - Escrever hooks que funcionam também no Windows
flashcards:
  - p: Qual exit code bloqueia a ação num PreToolUse?
    r: 2. O texto do stderr é mostrado ao Claude como motivo.
  - p: Como o script recebe os dados do evento?
    r: Em JSON pelo stdin. Por exemplo, tool_input.file_path traz o arquivo que seria editado.
  - p: Um allow nas permissões passa por cima de um hook que sai com 2?
    r: Não. O hook bloqueia antes de as regras de permissão serem avaliadas.
  - p: Como fazer um hook portátil entre macOS, Linux e Windows?
    r: Use exec form com "command" "node" e o script em "args", sem depender de Bash.
---

## CLAUDE.md ou hook?

| | CLAUDE.md | Hook |
|---|---|---|
| Natureza | Orientação: o Claude **tende** a seguir | Garantia: **sempre** roda |
| Bom para | Estilo, contexto, preferências | Formatar após editar, bloquear arquivos, notificar, validar comandos |

Se "esquecer uma vez" causa problema, vira hook.

## Eventos mais usados

| Evento | Quando dispara | Pode bloquear? |
|---|---|---|
| `PreToolUse` | Antes de uma ferramenta rodar | Sim |
| `PostToolUse` | Depois que a ferramenta deu certo | Não, mas pode dar feedback ao Claude |
| `UserPromptSubmit` | Ao enviar um prompt | Sim |
| `Stop` | Quando o Claude termina de responder | Sim, e faz o Claude continuar |
| `Notification` | Quando o Claude Code precisa da sua atenção | Não |
| `SessionStart` | Início ou retomada de sessão | Não |

Há muitos outros eventos (subagentes, compactação, worktrees, MCP…); veja a referência oficial.

## Configuração

Em `.claude/settings.json` (time) ou `~/.claude/settings.json` (você):

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/proteger-arquivos.mjs"]
          }
        ]
      }
    ]
  }
}
```

- **matcher:** nome da ferramenta, com regex simples (`Edit|Write`, `Bash`, `mcp__github__.*`).
- **`${CLAUDE_PROJECT_DIR}`:** raiz do projeto. Use sempre, porque o diretório atual pode mudar durante a sessão.
- **Exec form** (`command` + `args`): sem shell, e cada item de `args` é um argumento literal. É o jeito mais portátil.
- **Shell form** (só `command`): usa `sh`, o Git Bash ou o PowerShell no Windows. Necessário para pipes e `&&`.

## O script

```js
// .claude/hooks/proteger-arquivos.mjs
let entrada = '';
process.stdin.on('data', (p) => (entrada += p));
process.stdin.on('end', () => {
  const arquivo = JSON.parse(entrada).tool_input?.file_path ?? '';
  if (/(^|\/)\.env/.test(arquivo)) {
    console.error(`"${arquivo}" é protegido. Peça ao usuário para editar.`);
    process.exit(2); // bloqueia; o stderr vira o motivo
  }
  process.exit(0); // segue o fluxo normal de permissões
});
```

| Saída | Efeito |
|---|---|
| `0` | Segue normalmente |
| `2` | Bloqueia (em eventos bloqueáveis); o stderr vai para o Claude |
| Outro código | Erro não bloqueante, só registrado (no Windows sem Git Bash, alguns eventos tratam como falha) |

O botão abaixo cria esse hook completo no seu projeto, com proteção para `.env`, chaves e lockfiles.

## Depurar

- `/hooks` mostra o que está configurado.
- `claude --debug` registra a execução dos hooks no log de debug.
- Teste o script isolado: `echo '{"tool_input":{"file_path":".env"}}' | node .claude/hooks/proteger-arquivos.mjs; echo $?`

> Hooks rodam comandos com as **suas** permissões de usuário. Revise hooks de projetos de terceiros antes de abrir uma sessão neles.
