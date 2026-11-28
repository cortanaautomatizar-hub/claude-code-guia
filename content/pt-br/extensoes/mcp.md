---
title: MCP (Model Context Protocol)
description: Conectar o Claude a ferramentas e dados externos, escopos de instalação e como não vazar segredos.
ordem: 4
nivel: intermediario
fonte: https://code.claude.com/docs/pt/mcp
revisadoEm: 2026-11-28
resumo: "MCP é o padrão para dar ao Claude ferramentas externas: GitHub, bancos, Figma, Notion. Adicione com `claude mcp add`, escolhendo o escopo (local, projeto ou usuário). No .mcp.json do projeto, nunca escreva tokens: use ${VARIAVEL}."
templates: [mcp]
checklist:
  - Adicionar um servidor MCP remoto (HTTP) e um local (stdio)
  - Escolher o escopo certo para cada servidor
  - Referenciar segredos por variável de ambiente no .mcp.json
  - Verificar status e fazer login com /mcp
flashcards:
  - p: Onde ficam os servidores de escopo projeto?
    r: No .mcp.json da raiz, que vai para o git.
  - p: Onde ficam os de escopo local e usuário?
    r: Em ~/.claude.json.
  - p: Como referenciar um token no .mcp.json sem escrevê-lo?
    r: Com ${NOME_DA_VARIAVEL}, ou ${VAR:-padrão} para ter um valor padrão.
---

## Escopos

| Escopo | Carrega em | Compartilhado? | Onde fica |
|---|---|---|---|
| Local (padrão) | Só este projeto | Não | `~/.claude.json` |
| Projeto | Só este projeto | Sim, via git | `.mcp.json` na raiz |
| Usuário | Todos os seus projetos | Não | `~/.claude.json` |

## Adicionar

**Servidor remoto (HTTP):**

```bash
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

**Servidor local (stdio)**, com o comando depois de `--`:

```bash
claude mcp add arquivos -- npx -y @modelcontextprotocol/server-filesystem ./docs
```

**Escopo de projeto**, para gravar no `.mcp.json`:

```bash
claude mcp add --scope project --transport http github https://api.githubcopilot.com/mcp/
```

Depois, na sessão, use `/mcp` para ver o status, fazer login OAuth e reconectar.

## .mcp.json sem segredos

O `.mcp.json` vai para o git. Tokens entram por **variável de ambiente**:

```json
{
  "mcpServers": {
    "api": {
      "type": "http",
      "url": "${API_BASE_URL:-https://api.exemplo.com}/mcp",
      "headers": { "Authorization": "Bearer ${API_KEY}" }
    }
  }
}
```

- `${VAR}` vira o valor da variável; `${VAR:-padrão}` usa o padrão se ela não existir.
- Variável ausente e sem padrão: o servidor carrega mesmo assim, com aviso em `/mcp`.
- Se um token já foi commitado, **revogue-o**: apagar o arquivo não remove o token do histórico do git.

O inspetor desta extensão procura padrões de tokens (GitHub, AWS, Slack, Google, OpenAI, Anthropic) e valores literais em chaves como `TOKEN` e `API_KEY`.

## Segurança

- Servidores MCP rodam código ou acessam serviços em seu nome: instale só de fontes confiáveis.
- Num projeto novo, o Claude Code pede aprovação antes de usar os servidores do `.mcp.json`. No modo `-p` (headless) **não há essa pergunta**; veja [Headless](../automacao/headless.md).
