---
title: Criar e publicar plugins
description: Empacotar skills, subagentes, hooks e servidores num plugin, testar localmente, declarar dependências e distribuir por um marketplace.
ordem: 7
nivel: avancado
fonte: https://code.claude.com/docs/pt/plugins/create
revisadoEm: 2026-11-28
resumo: "Um plugin é uma pasta com .claude-plugin/plugin.json e as peças nas pastas padrão (skills/, agents/, hooks/hooks.json, .mcp.json). Valide com claude plugin validate, teste com claude --plugin-dir e distribua por um marketplace: um repositório com .claude-plugin/marketplace.json."
checklist:
  - Montar a estrutura de um plugin com manifesto e uma skill
  - Validar e testar o plugin localmente sem instalar
  - Explicar por que um CLAUDE.md na raiz do plugin não funciona
  - Publicar o plugin num marketplace próprio e instalá-lo de lá
  - Medir quanto contexto o plugin ocupa
flashcards:
  - p: Qual arquivo fica dentro de .claude-plugin/?
    r: Só o manifesto, plugin.json (e marketplace.json, se o repositório também for um marketplace). As outras pastas ficam na raiz do plugin.
  - p: Como uma skill de plugin é chamada?
    r: /nome-do-plugin:nome-da-skill. O name do manifesto vira o prefixo.
  - p: Como testar mudanças sem reinstalar?
    r: Abra com claude --plugin-dir ./meu-plugin e rode /reload-plugins depois de cada edição.
  - p: Onde guardar uma chave de API que o plugin precisa?
    r: Peça ao usuário com userConfig no plugin.json, marcando o campo como sensitive. Nunca no código do plugin.
---

## Estrutura

```text
meu-plugin/
├─ .claude-plugin/
│  └─ plugin.json        # manifesto: só ele fica aqui dentro
├─ skills/
│  └─ revisar-pr/
│     └─ SKILL.md
├─ agents/               # subagentes
├─ hooks/
│  └─ hooks.json         # mesmo formato do "hooks" do settings.json
├─ .mcp.json             # servidores MCP
├─ .lsp.json             # servidores de linguagem (opcional)
└─ bin/                  # executáveis que entram no PATH do Bash
```

Manifesto mínimo:

```json
{
  "name": "meu-plugin",
  "description": "Uma linha que aparece no /plugin.",
  "version": "1.0.0",
  "author": { "name": "Seu nome" }
}
```

- `name` é obrigatório, sem espaços, e **vira prefixo**: a skill `revisar-pr` é chamada como `/meu-plugin:revisar-pr`, e os subagentes como `meu-plugin:nome`. Não troque o `name` depois de publicar.
- `version` fixa os usuários naquela versão: aumente a cada lançamento.
- Para começar do zero, `claude plugin init meu-plugin` gera a estrutura.

## As peças

Cada peça segue o formato do tópico correspondente, agora dentro da pasta do plugin:

| Peça | Onde fica | Detalhe de plugin |
|---|---|---|
| [Skills](skills.md) | `skills/<nome>/SKILL.md` | Prefira skills a `commands/`, que é o formato antigo |
| [Subagentes](subagentes.md) | `agents/` | Chamados como `plugin:nome` |
| [Hooks](../automacao/hooks.md) | `hooks/hooks.json` | Use `${CLAUDE_PLUGIN_ROOT}` para apontar scripts do plugin |
| [MCP](mcp.md) | `.mcp.json` (chave `mcpServers`) | Aparecem no `/mcp` como `plugin:<plugin>:<servidor>` |
| [Servidores de linguagem](inteligencia-de-codigo.md) | `.lsp.json` | Cada servidor com `command`, `args` e as extensões de arquivo que atende |

Dois cuidados que pegam muita gente:

- **Um `CLAUDE.md` na raiz do plugin não é carregado.** Instruções vão numa skill.
- **Segredos:** se o plugin precisa de uma chave, peça com `userConfig` no `plugin.json`, marcando o campo como `sensitive`. Nunca deixe a chave no código.

## Testar localmente

```bash
claude plugin validate ./meu-plugin      # confere a estrutura
claude --plugin-dir ./meu-plugin         # abre uma sessão com o plugin carregado
```

Dentro da sessão, rode `/reload-plugins` a cada mudança e confira em `/plugin` (abas **Instalados** e **Erros**) e em `/mcp`.

## Dependências

Um plugin pode exigir outro no campo `dependencies` do `plugin.json`, pelo nome ou com uma faixa de versão:

```json
"dependencies": ["outro-plugin", { "name": "base", "version": "^2.0" }]
```

As faixas de versão são resolvidas por tags git no formato `<plugin>--v<versão>`; `claude plugin tag --push` cria a tag. As dependências são instaladas junto, e `claude plugin prune` limpa as que sobraram. Para testar, carregue os dois: `claude --plugin-dir ./base --plugin-dir ./meu-plugin`.

## Publicar

Três caminhos, do mais simples ao mais amplo:

1. **Compartilhar a pasta** (ou um `.zip`) direto com quem vai usar.
2. **Marketplace próprio:** um repositório git com `.claude-plugin/marketplace.json`:

   ```json
   {
     "name": "minhas-ferramentas",
     "owner": { "name": "Seu nome" },
     "plugins": [{ "name": "meu-plugin", "source": "./" }]
   }
   ```

   Quem for usar roda `/plugin marketplace add dono/repositorio` e `/plugin install meu-plugin@minhas-ferramentas`. É o caminho certo para um time.
3. **Diretório da Anthropic:** envio pelo portal de diretório do claude.ai, que exige plano pago. Antes, rode `claude plugin validate --strict`.

## Medir e testar a qualidade

- **Custo de contexto:** `claude plugin details meu-plugin` mostra quanto o plugin ocupa em **toda** mensagem (as descrições de skills e subagentes) e quanto cada peça custa quando é usada. Para baixar, encurte as `description`.
- **Uso:** o painel `/plugin` agrupa plugins que não são usados há algum tempo.
- **Evals:** `claude plugin eval` roda casos de teste (pasta `evals/`) com e sem o plugin e mostra quanto ele melhora o resultado. Cada execução faz chamadas reais ao modelo e é cobrada. Detalhes na [página oficial de evals](https://code.claude.com/docs/pt/plugin-evals).
- **Recomendar pela sua CLI:** se você mantém uma ferramenta de linha de comando e publicou o plugin dela num marketplace oficial, a CLI pode sugerir a instalação quando roda dentro do Claude Code. Veja a [página oficial](https://code.claude.com/docs/pt/plugins/cli-hints).

Antes de publicar, releia a seção de segurança de [plugins](plugins.md): quem instala vai rodar o seu código com os privilégios dele.
