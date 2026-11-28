---
title: Tarefas agendadas
description: Repetir um prompt com /loop, agendar no app de desktop ou na nuvem, e escolher a opção certa para cada caso.
ordem: 3
nivel: intermediario
fonte: https://code.claude.com/docs/pt/scheduled-tasks
revisadoEm: 2026-11-28
resumo: "Três jeitos de agendar, que mudam conforme onde rodam: /loop repete um prompt enquanto a sessão está aberta; o app de desktop roda tarefas no seu computador com o app aberto; a nuvem roda mesmo com o notebook desligado."
checklist:
  - Escolher entre /loop, desktop e nuvem para uma tarefa real
  - Criar um /loop e pará-lo
  - Criar uma tarefa na nuvem disparada por horário ou por um evento do GitHub
  - Explicar por que segredos não devem ir no prompt de uma tarefa agendada
flashcards:
  - p: Qual opção continua rodando com o notebook fechado?
    r: A tarefa agendada na nuvem. As outras duas dependem do seu computador ligado.
  - p: O que acontece com um /loop quando você fecha a sessão?
    r: Ele para. O /loop só existe enquanto o Claude Code está aberto.
  - p: Qual o intervalo mínimo do /loop?
    r: 1 minuto.
  - p: Com que permissões uma tarefa na nuvem roda?
    r: Por padrão, no modo automático, sem ninguém aprovando cada passo. Por isso o prompt precisa ser claro e restrito.
---

## Qual usar

| | `/loop` | App de desktop | Nuvem |
|---|---|---|---|
| Onde roda | Na sessão aberta | No seu computador | Numa máquina da Anthropic |
| Computador precisa estar ligado? | Sim, com a sessão aberta | Sim, com o app aberto | Não |
| Acessa arquivos locais? | Sim | Sim | Não: clona o repositório do GitHub |
| Bom para | Acompanhar algo por alguns minutos ou horas | Rotinas no seu projeto local | Rotinas que não podem depender da sua máquina |

Regra prática: vigiar algo **agora** → `/loop`. Rotina **diária** no seu projeto → desktop. Rotina que precisa rodar **sempre**, até de madrugada → nuvem.

## `/loop`: repetir dentro da sessão

```text
/loop 5m confira se o deploy terminou e me avise se falhou
/loop 1h rode os testes e resuma o que quebrou
/loop confira a fila de PRs
```

- Com intervalo (`5m`, `1h`), repete nesse ritmo. **Sem intervalo**, o próprio Claude decide quando voltar, conforme o que está esperando.
- Só dispara quando o Claude Code está aberto e ocioso. Fechou a sessão, acabou o loop.
- Tarefas recorrentes expiram sozinhas 30 dias depois de criadas.
- Para desligar o agendamento de vez (ex.: numa máquina compartilhada): `CLAUDE_CODE_DISABLE_CRON=1`.

## No app de desktop

Na aba **Code** do app, abra **Agendadas** → **Nova tarefa**, escolha a pasta do projeto, o prompt e a frequência, e deixe marcado que roda só neste computador.

- Roda numa pasta local e enxerga seus arquivos, inclusive o que você ainda não commitou.
- Só roda com o app aberto e o computador acordado. A opção de manter o computador acordado não impede que o notebook durma ao fechar a tampa.
- Se perder um horário, executa **uma vez** ao voltar, desde que dentro de 7 dias.

## Na nuvem

Crie em claude.ai/code ou, dentro de uma sessão, com `/schedule`. Além de horário fixo, a tarefa pode ser disparada por:

- **Eventos do GitHub**, como um PR aberto;
- **Uma chamada de API**, para integrar com outro sistema.

Roda numa máquina virtual da Anthropic a partir do repositório no GitHub, então só vê o que já foi enviado (`git push`). Exige um plano pago do claude.ai e ainda é um recurso em prévia.

## Cuidados

- **Permissões:** na nuvem, a tarefa roda por padrão no modo automático. Escreva prompts restritos ("revise o PR e comente", não "resolva o que achar").
- **Custo:** cada execução consome a cota do plano. Um `/loop 1m` esquecido gasta muito.
- **Segredos:** nunca coloque tokens ou senhas no texto do prompt. Use variáveis de ambiente ou a configuração do serviço.
- **Ambiente corporativo:** os recursos de nuvem dependem do login no claude.ai e da política da organização; podem estar bloqueados.

Para rodar o Claude Code a partir do seu próprio cron ou da CI, sem esses recursos, veja o [modo headless](headless.md). Para trabalhar na nuvem de forma interativa, veja [trabalho remoto e na nuvem](../fluxos/trabalho-remoto.md).
