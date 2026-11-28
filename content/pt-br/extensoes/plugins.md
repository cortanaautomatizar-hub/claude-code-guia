---
title: Plugins
description: Instalar pacotes de skills, subagentes, hooks e MCP, escolher marketplace e escopo, manter atualizado e revisar antes de confiar.
ordem: 5
nivel: intermediario
fonte: https://code.claude.com/docs/pt/discover-plugins
revisadoEm: 2026-11-28
resumo: "Um plugin é um pacote que instala de uma vez skills, subagentes, hooks, servidores MCP e comandos. Você encontra num marketplace e instala com /plugin install nome@marketplace. Ele roda com as suas permissões de usuário: revise antes de instalar."
checklist:
  - Instalar um plugin do marketplace oficial
  - Adicionar um marketplace de terceiros
  - Escolher o escopo certo para um plugin do time
  - Desligar um plugin sem desinstalar
  - Dizer em qual arquivo a instalação fica registrada
  - Diferenciar marketplace oficial, da comunidade e de terceiros
  - Revisar hooks, MCP e bin/ de um plugin antes de instalar
flashcards:
  - p: Qual o nome do marketplace da comunidade da Anthropic na hora de instalar?
    r: claude-community (o repositório se chama anthropics/claude-plugins-community).
  - p: As regras de permissão do settings.json bloqueiam um hook de plugin?
    r: Não. Elas controlam as ferramentas que o Claude chama, não o código que o plugin executa sozinho.
  - p: O que um plugin pode trazer?
    r: Skills, subagentes, hooks, servidores MCP e comandos, tudo num pacote só.
  - p: Onde fica registrado um plugin instalado no escopo de projeto?
    r: Em enabledPlugins, no .claude/settings.json do repositório.
  - p: Marketplaces de terceiros se atualizam sozinhos?
    r: Não. A atualização automática vem ligada só nos marketplaces oficiais.
  - p: O que rodar depois de atualizar um plugin com a sessão aberta?
    r: /reload-plugins, para a sessão carregar a versão nova.
---

## O que é um plugin

Uma pasta com um manifesto (`.claude-plugin/plugin.json`) que junta peças que você já conhece:

| Peça | O que traz | Tópico |
|---|---|---|
| Skills | Receitas reutilizáveis | [Skills](skills.md) |
| Subagentes | Assistentes especializados | [Subagentes](subagentes.md) |
| Hooks | Ações automáticas em eventos | [Hooks](../automacao/hooks.md) |
| Servidores MCP | Acesso a ferramentas externas | [MCP](mcp.md) |
| Comandos | Atalhos `/nome` | [Comandos](comandos.md) |

Configurar cada peça à mão funciona para o seu projeto. O plugin serve para **reaproveitar e distribuir**: um comando instala tudo, e uma atualização chega para todo mundo que usa.

## Usar plugins

### Marketplaces

Um marketplace é um catálogo de plugins guardado num repositório ou numa pasta. Para adicionar um:

```text
/plugin marketplace add dono/repositorio
```

Também aceita uma URL Git, um caminho local ou o endereço de um `marketplace.json`. Não confunda com claude.com/marketplace, que é outra coisa.

### Os marketplaces da Anthropic

| Marketplace (nome para instalar) | Repositório | O que tem | Já vem adicionado? |
|---|---|---|---|
| `claude-plugins-official` | `anthropics/claude-plugins-official` | Plugins de parceiros e outros autores, mais um conjunto mantido pela Anthropic (ex.: `commit-commands`, `code-review`, os plugins de [inteligência de código](inteligencia-de-codigo.md)) | Sim, na primeira sessão no terminal |
| `claude-community` | `anthropics/claude-plugins-community` | Plugins de terceiros enviados à Anthropic | Não |

Para usar o da comunidade, adicione e instale com o **nome do marketplace**, não o do repositório:

```text
/plugin marketplace add anthropics/claude-plugins-community
/plugin install nome-do-plugin@claude-community
```

Qualquer outro marketplace é de **terceiros**: a Anthropic não revisa o conteúdo. O antigo `claude-code-plugins` foi descontinuado.

### Instalar

```text
/plugin                                              # painel: Descobrir, Instalados, Marketplaces, Erros
/plugin install commit-commands@claude-plugins-official
```

O formato é sempre `nome@marketplace`. Fora de uma sessão, no terminal:

```bash
claude plugin install commit-commands@claude-plugins-official --scope project
```

### Escolher o escopo

| Escopo | Onde fica registrado | Para quem vale |
|---|---|---|
| Usuário (padrão) | `enabledPlugins` em `~/.claude/settings.json` | Você, em todos os projetos |
| Projeto | `enabledPlugins` em `.claude/settings.json` | Todo o time (vai no git) |
| Local | `enabledPlugins` em `.claude/settings.local.json` | Só você, só neste projeto |

Se o mesmo plugin aparecer em mais de um, vale o mais específico: local, depois projeto, depois usuário. Os arquivos baixados ficam em `~/.claude/plugins/`. Mais sobre esses arquivos em [settings e permissões](../configuracao/settings-e-permissoes.md).

### Gerenciar

- No painel `/plugin`, aba **Instalados**: ligar, desligar, desinstalar e ver o que cada plugin acrescenta às suas sessões.
- Desligar mantém o plugin instalado e só tira da sessão: bom para testar se é ele que está causando um problema.
- No terminal: `claude plugin list` lista o que está instalado, e `claude plugin prune` remove o que você não usa mais.

### Atualizar

- Marketplaces oficiais se atualizam sozinhos ao abrir a sessão, e os plugins instalados deles junto. Nos de terceiros a atualização automática vem desligada; dá para ligar na aba **Marketplaces**.
- Para atualizar um plugin agora: `claude plugin update nome@marketplace`. Não existe um comando que atualize todos de uma vez.
- Com a sessão aberta, rode `/reload-plugins` depois de atualizar.

## Plugins no time

Instalar no escopo de projeto grava o plugin em `.claude/settings.json`, que vai para o repositório. Mesmo assim, cada pessoa roda a instalação uma vez no próprio clone:

```bash
claude plugin install nome@marketplace --scope project
```

Organizações podem ir além pelas configurações gerenciadas: forçar a instalação de um plugin, permitir só certos marketplaces ou bloquear instalações.

## Segurança e confiança

Um plugin roda **com os seus privilégios de usuário**, e a Anthropic não controla nem consegue verificar o conteúdo dele, nem no marketplace oficial. O que ele pode executar na sua máquina:

- **Hooks** e **monitores**: comandos de shell em eventos ou em segundo plano;
- **Servidores MCP e LSP**: processos que sobem com a sessão;
- **Pasta `bin/`**: entra no `PATH` do Bash enquanto o plugin está ligado;
- **Skills, comandos e subagentes**: texto que entra no contexto do Claude e orienta o que ele faz.

As [regras de permissão](../configuracao/settings-e-permissoes.md) controlam as ferramentas que o **Claude** chama. Elas **não** controlam o código que o plugin roda sozinho, como um hook.

### Antes de instalar

1. Veja de onde vem o marketplace: `claude plugin marketplace list`.
2. No painel `/plugin`, leia a seção do que **será instalado** e abra o repositório do plugin.
3. No repositório, leia `hooks/hooks.json`, `.mcp.json` e a pasta `bin/`: é ali que está o código que roda sozinho.
4. Depois de instalar, `claude plugin details nome` mostra tudo o que o plugin trouxe.
5. Se não confiar mais, `claude plugin uninstall nome` e remova também o marketplace.

A atualização automática pode trocar arquivos depois que você revisou. Em marketplaces de terceiros, que vêm sem atualização automática, deixe assim.

### Na organização

Pelas configurações gerenciadas, o administrador pode permitir ou bloquear marketplaces, forçar plugins ligados, impedir o carregamento de plugins por pasta local (`--plugin-dir`) e acrescentar um aviso próprio na tela de instalação.

## Outros cuidados

- **Contexto:** cada plugin ligado acrescenta os nomes das suas skills e subagentes a toda mensagem, e os servidores MCP dele sobem em toda sessão. Desligue o que não usa.
- **Nuvem:** sessões na nuvem não carregam plugins dos escopos de usuário e local. Veja [trabalho remoto e na nuvem](../fluxos/trabalho-remoto.md).
- **Máquina corporativa:** a política da organização pode bloquear marketplaces ou instalações. Se um plugin não aparecer, confira a aba **Erros** antes de insistir.

## Próximos passos

- Dar ao Claude diagnósticos e navegação de código de verdade: [inteligência de código](inteligencia-de-codigo.md).
- Empacotar suas próprias skills e hooks: [criar e publicar plugins](criar-plugins.md).
