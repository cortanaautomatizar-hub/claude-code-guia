---
title: Trabalho remoto e na nuvem
description: Controlar uma sessão local pelo celular com Remote Control, rodar sessões na nuvem e mover uma sessão entre superfícies.
ordem: 2
nivel: intermediario
fonte: https://code.claude.com/docs/pt/remote-control
revisadoEm: 2026-11-28
resumo: "Dois modelos: no Remote Control o código roda na sua máquina e você só controla de longe, pelo celular ou navegador; nas sessões na nuvem tudo roda numa máquina da Anthropic e continua com o seu computador desligado. O teleport traz uma sessão da nuvem para o terminal."
checklist:
  - Escolher entre Remote Control e sessão na nuvem para um caso real
  - Continuar pelo celular uma sessão aberta no terminal
  - Iniciar uma tarefa na nuvem e trazê-la para o terminal com --teleport
  - Explicar o risco de segurança dos Channels
flashcards:
  - p: No Remote Control, onde o código roda?
    r: Na sua máquina. O celular ou o navegador só envia mensagens e mostra o resultado.
  - p: Por que um commit local não aparece na sessão na nuvem?
    r: A nuvem clona o repositório do GitHub. O que não foi enviado com git push não está lá.
  - p: O que o teleport exige?
    r: Repositório limpo, o mesmo repositório da sessão, a branch enviada para o remoto e a mesma conta do claude.ai.
  - p: Qual o maior risco dos Channels?
    r: Quem pode responder pelo canal pode aprovar o uso de ferramentas. Por isso só remetentes da lista de permitidos são aceitos.
---

## Os dois modelos

| | Remote Control | Sessão na nuvem |
|---|---|---|
| Onde o código roda | No seu computador | Numa máquina virtual da Anthropic |
| Precisa do computador ligado? | Sim, com o `claude` rodando | Não |
| Enxerga | Seus arquivos locais, ferramentas e MCP | O repositório clonado do GitHub |
| Bom para | Continuar do celular o que você começou na mesa | Tarefas longas ou várias em paralelo, sem prender sua máquina |

Os dois exigem login no claude.ai (chave de API não serve) e, em contas Team e Enterprise, que o administrador libere o recurso.

## Remote Control: sua sessão, de qualquer lugar

```bash
claude --rc          # abre uma sessão já disponível remotamente
claude rc            # modo servidor: fica esperando conexões
```

Dentro de uma sessão aberta, `/remote-control` faz o mesmo. Depois, abra a sessão em claude.ai/code ou no app do Claude no celular.

- O computador precisa continuar ligado e o processo `claude` rodando. Se ele dormir, a sessão para.
- Funciona a partir do terminal, do app de desktop e do VS Code.
- Não funciona com Bedrock, Vertex, Foundry ou um `ANTHROPIC_BASE_URL` próprio.
- Enquanto conectado, a transcrição passa pelos servidores da Anthropic.

## Sessões na nuvem

```bash
claude --cloud "atualize as dependências e rode os testes"
```

Também dá para começar em claude.ai/code, na aba Code do app do celular ou no app de desktop.

- Continua rodando com o notebook fechado e consome a cota do plano.
- **Clona do GitHub:** faça `git push` antes. Um repositório sem remoto no GitHub pode ser enviado como pacote.
- A rede da máquina é restrita por padrão, e o modo que pula todas as permissões não existe na nuvem.

## Mover a sessão entre superfícies

- **Nuvem → terminal:** `claude --teleport` mostra suas sessões para escolher (ou passe o id). Dentro do terminal, `/teleport` ou `/tp`. Exige o repositório sem alterações pendentes, a branch da sessão enviada para o remoto e a mesma conta.
- **Terminal → app de desktop:** `/desktop` leva a sessão atual para o app, onde a revisão de diffs é visual.

## Channels: mensagens de fora entrando na sessão (prévia)

Channels são plugins que entregam mensagens do Telegram, do Discord ou do iMessage numa sessão aberta, para você pedir coisas sem abrir o terminal:

```bash
claude --channels plugin:telegram@claude-plugins-official
```

- Precisa do Bun instalado e só aceita plugins de canal da lista permitida.
- **Segurança:** quem consegue responder pelo canal consegue aprovar ações do Claude. Só libere remetentes que você controla (código de pareamento ou lista de identificadores).
- Como todo plugin, ele traz código de terceiros para a sua sessão. Veja os cuidados com integrações externas em [MCP](../extensoes/mcp.md).

## Cuidados

- **Máquina corporativa:** Remote Control e nuvem dependem do login no claude.ai e da política da organização; podem estar bloqueados. Confirme antes de montar um fluxo em cima deles.
- **Código da empresa na nuvem:** a sessão na nuvem clona o repositório para uma máquina da Anthropic. Verifique se a política do seu time permite.
- **Revise ao voltar:** trabalho feito longe da mesa é o que mais precisa de revisão do diff antes do merge.

Para tarefas que rodam sozinhas em horário fixo, veja [tarefas agendadas](../automacao/tarefas-agendadas.md).
