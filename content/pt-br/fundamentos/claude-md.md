---
title: CLAUDE.md e memória
description: Instruções permanentes que o Claude lê em toda sessão, onde ficam e como escrever bem.
ordem: 1
nivel: basico
fonte: https://code.claude.com/docs/pt/memory
revisadoEm: 2026-11-28
resumo: "CLAUDE.md é o manual do projeto para o Claude: comandos, convenções e cuidados. Ele é lido no início de toda sessão. Mantenha abaixo de ~200 linhas, seja específico e mova regras de uma área só para .claude/rules/ com `paths`."
templates: [claude-md]
checklist:
  - Saber os quatro lugares onde um CLAUDE.md pode ficar e quem cada um afeta
  - Escrever instruções específicas e verificáveis
  - Usar @arquivo para importar outro arquivo
  - Explicar quando o AGENTS.md é lido e quando é ignorado
flashcards:
  - p: Qual é o tamanho recomendado de um CLAUDE.md?
    r: Menos de 200 linhas. Arquivos longos gastam contexto e são seguidos com menos rigor.
  - p: Onde ficam suas preferências pessoais de um projeto, fora do git?
    r: No CLAUDE.local.md, na raiz do projeto, que deve estar no .gitignore.
  - p: Se existem CLAUDE.md e AGENTS.md, qual o Claude lê?
    r: Só o CLAUDE.md. Para usar os dois, coloque a linha @AGENTS.md dentro do CLAUDE.md.
---

## Onde fica e quem afeta

| Arquivo | Escopo | Vai para o git? |
|---|---|---|
| `~/.claude/CLAUDE.md` | Você, em todos os projetos | Não |
| `./CLAUDE.md` ou `./.claude/CLAUDE.md` | Todo o time, neste projeto | Sim |
| `./CLAUDE.local.md` | Só você, neste projeto | Não (adicione ao `.gitignore`) |
| `CLAUDE.md` em subpastas | Carregado quando o Claude mexe em arquivos daquela pasta | Sim |

Os arquivos **se somam**, nenhum sobrescreve o outro. O conteúdo mais próximo da pasta onde você abriu o Claude é lido por último.

## O que escrever

Bom CLAUDE.md responde: *o que um colega novo precisaria saber para não errar no primeiro dia?*

- **Comandos:** como instalar, rodar, testar e fazer lint.
- **Convenções que não são óbvias:** "usamos `pnpm`, não `npm`", "datas sempre em UTC".
- **Cuidados:** "nunca editar `migrations/` já aplicadas", "confirmar antes de deploy".

Evite:

- Regras genéricas que o Claude já segue ("escreva código limpo").
- Textos longos: cada linha ocupa contexto em **toda** sessão.
- Segredos e dados pessoais: o arquivo costuma ir para o git.

## Organizar quando crescer

**Imports:** inclua outro arquivo com `@caminho`:

```markdown
Veja a arquitetura em @docs/arquitetura.md e as regras de API em @docs/api.md.
```

> Imports organizam, mas **não economizam contexto**: o arquivo importado é carregado junto.

**Regras por caminho:** arquivos em `.claude/rules/*.md` com o campo `paths` no frontmatter só carregam quando o Claude trabalha em arquivos correspondentes:

```markdown
---
paths: ["src/api/**"]
---
Toda rota nova precisa de validação de entrada e teste de integração.
```

## AGENTS.md

O Claude Code lê `AGENTS.md`, o padrão usado por outros agentes, **apenas se não houver CLAUDE.md**. Se você tem os dois, importe um no outro:

```markdown
@AGENTS.md

## Específico do Claude Code
- ...
```

O inspetor desta extensão avisa quando um `AGENTS.md` está sendo ignorado.

## Auto memory

Além do que você escreve, o Claude pode guardar aprendizados sozinho (auto memory). Use `/memory` para ver e editar os arquivos de memória ou desligar o recurso.

Próximo: [o diretório .claude/](diretorio-claude.md).
