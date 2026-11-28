---
title: Skills
description: Receitas reutilizáveis em SKILL.md que o Claude carrega quando o pedido combina, ou via /nome.
ordem: 2
nivel: intermediario
fonte: https://code.claude.com/docs/pt/skills
revisadoEm: 2026-11-28
resumo: "Uma skill é uma pasta com SKILL.md: frontmatter (o principal é a description) mais instruções. O Claude vê só a descrição até precisar; aí carrega o resto. Use para processos que você repete: revisar PR, publicar, padrão de testes."
templates: [skill]
checklist:
  - Criar uma skill com uma description que diz o que faz e quando usar
  - Impedir que o Claude invoque a skill sozinho
  - Pré-aprovar ferramentas para a skill
  - Colocar arquivos de apoio na pasta da skill
flashcards:
  - p: Qual campo do frontmatter é o mais importante?
    r: description. É por ela que o Claude decide quando aplicar a skill.
  - p: Como fazer uma skill que só roda quando você digita /nome?
    r: disable-model-invocation, definido como true.
  - p: O que acontece se o --- do frontmatter não estiver na primeira linha?
    r: O Claude Code lê o arquivo inteiro como conteúdo e ignora todos os campos.
---

## Estrutura

```text
.claude/skills/
└─ revisar-pr/
   ├─ SKILL.md          # obrigatório
   ├─ checklist.md      # apoio (opcional)
   └─ scripts/diff.sh   # apoio (opcional)
```

No projeto, use `.claude/skills/`; para valer em todos os projetos, `~/.claude/skills/`.

## SKILL.md

```markdown
---
name: revisar-pr
description: Revisa um pull request procurando bugs, testes faltando e quebras de contrato. Use quando pedirem revisão de PR ou de um diff.
allowed-tools: Bash(gh pr diff *) Read Grep
---

# Revisar PR

1. Baixe o diff com gh pr diff.
2. Para cada arquivo, procure: bugs de lógica, casos de borda, testes ausentes.
3. Consulte checklist.md para as regras do time.
4. Responda com achados no formato arquivo:linha → problema → sugestão.
```

## Campos principais

| Campo | Para quê |
|---|---|
| `description` | **Recomendado.** O que faz e quando usar; descrição e `when_to_use` juntas são cortadas em 1.536 caracteres |
| `name` | Nome do comando `/nome`; o padrão é o nome da pasta |
| `when_to_use` | Gatilhos extras, como frases e exemplos de pedidos |
| `disable-model-invocation` | `true` faz a skill rodar só quando você digita `/nome` |
| `user-invocable` | `false` esconde do menu `/`, para conhecimento de fundo |
| `allowed-tools` | Ferramentas pré-aprovadas enquanto a skill roda |
| `paths` | Globs que ativam a skill só para certos arquivos |
| `context: fork` | Roda a skill num subagente separado |

Todos os campos são opcionais, e um campo com nome errado é **ignorado sem erro**. Confira a grafia, com hífens.

## Escrevendo bem

- **Descrição primeiro:** comece pelo caso de uso principal ("Revisa PR…"), depois quando usar.
- **Passos verificáveis:** termine com um critério de pronto ("rodar os testes antes de concluir").
- **Arquivos de apoio** em vez de uma SKILL.md gigante: cite-os pelo caminho.
- **Teste:** peça algo que deveria acionar a skill e veja se ela é usada; ajuste a descrição se não for.

Use `/skills` para listar as skills e ver quanto contexto cada uma ocupa.
