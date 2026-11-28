---
title: Inteligência de código (LSP)
description: Plugins que ligam o Claude ao servidor de linguagem do seu projeto para ver erros de tipo na hora e navegar por símbolos.
ordem: 6
nivel: intermediario
fonte: https://code.claude.com/docs/pt/plugins/code-intelligence
revisadoEm: 2026-11-28
resumo: "Um plugin de inteligência de código conecta o Claude ao servidor de linguagem (LSP) da sua linguagem. Depois de cada edição ele vê erros de tipo, imports faltando e erros de sintaxe sem rodar o compilador, e acha definições e referências pelo símbolo, não por busca de texto. O plugin não traz o servidor: instale o binário à parte."
checklist:
  - Instalar o plugin LSP da linguagem do projeto e o servidor correspondente
  - Confirmar que os diagnósticos aparecem depois de uma edição
  - Resolver o erro "Executable not found in $PATH"
  - Dizer onde a inteligência de código não funciona
flashcards:
  - p: O plugin LSP já inclui o servidor de linguagem?
    r: "Não. O plugin só faz a ligação; o binário (ex.: typescript-language-server, pyright) você instala à parte."
  - p: Como saber que está funcionando?
    r: Depois que o Claude edita um arquivo da linguagem, aparece a linha "Found N new diagnostic issues…"; Ctrl+O mostra os detalhes.
  - p: O que o Claude ganha com o LSP?
    r: Diagnósticos logo após cada edição e uma ferramenta de navegação por símbolos (definições e referências).
  - p: Funciona em sessões na nuvem?
    r: Não. Só em sessões locais.
---

## O que muda

Sem LSP, o Claude descobre um erro de tipo quando roda o build ou os testes. Com LSP, ele vê o erro **logo depois de editar**, igual ao sublinhado vermelho do seu editor, e corrige antes de seguir. Ele também ganha uma ferramenta de leitura para ir à definição de um símbolo e listar onde ele é usado, mais precisa do que procurar o nome no texto.

## Instalar

São dois passos: o plugin (a ligação) e o servidor (o programa).

**1. O servidor da linguagem**, por exemplo para TypeScript:

```bash
npm install -g typescript-language-server typescript
which typescript-language-server     # tem que mostrar um caminho
```

**2. O plugin**, numa sessão do Claude Code:

```text
/plugin install typescript-lsp@claude-plugins-official
```

| Linguagem | Plugin | Servidor a instalar |
|---|---|---|
| TypeScript / JavaScript | `typescript-lsp` | `typescript-language-server` |
| Python | `pyright-lsp` | `pyright-langserver` (pacote pyright) |
| Go | `gopls-lsp` | `gopls` |
| Rust | `rust-analyzer-lsp` | `rust-analyzer` |
| Java | `jdtls-lsp` | `jdtls` |
| C / C++ | `clangd-lsp` | `clangd` |
| C# | `csharp-lsp` | `csharp-ls` |
| PHP | `php-lsp` | `intelephense` |
| Ruby | `ruby-lsp` | `ruby-lsp` |
| Kotlin, Swift, Lua, Liquid | `kotlin-lsp`, `swift-lsp`, `lua-lsp`, `liquid-lsp` | o servidor de cada linguagem |

Todos estão no marketplace oficial (`claude-plugins-official`). Veja como funcionam marketplaces e escopos em [plugins](plugins.md).

Se o servidor já estiver no seu `PATH` e o plugin não, o Claude Code pode sugerir a instalação uma vez por sessão. Dá para aceitar, adiar ou desligar essas sugestões.

## Conferir

1. Peça ao Claude uma edição num arquivo da linguagem.
2. Deve aparecer uma linha como "Found 2 new diagnostic issues in 1 file". **Ctrl+O** mostra os detalhes.
3. Não apareceu? Abra `/plugin` → aba **Erros**. A mensagem mais comum é "Executable not found in $PATH": o servidor não está instalado ou não está no `PATH` do terminal onde você abriu o Claude.

## Limites

- **Não funciona em sessões na nuvem**, só nas locais.
- O servidor consome memória enquanto indexa o projeto; em projetos grandes isso pesa.
- Em monorepos, o servidor pode acusar imports "não encontrados" que existem. Na dúvida, confirme com o build.
- **Sem permissão de administrador** (ex.: Windows corporativo): instale o servidor no seu usuário, como `npm install -g` com o npm configurado numa pasta sua, e garanta que essa pasta está no `PATH`.

## Linguagem sem plugin oficial

Um plugin pode declarar qualquer servidor de linguagem num arquivo `.lsp.json`. É o mesmo mecanismo dos plugins oficiais; veja [criar e publicar plugins](criar-plugins.md).
