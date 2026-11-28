# Como contribuir

Obrigado por ajudar! Este guia funciona como um livro aberto: correções e tópicos novos são muito bem-vindos.

## Ambiente

Requisitos: Node 20+ e VS Code 1.95+. Não precisa de permissão de administrador.

```bash
npm install
npm run build          # conteúdo (content/ → dist/content) + bundle da extensão
npm test               # testes unitários (vitest)
npm run lint && npm run typecheck
npm run test:integration   # abre um VS Code de teste (baixa na 1ª vez)
```

Para testar na prática, aperte **F5** no VS Code. Isso abre uma janela "Extension Development Host" com a extensão carregada.

## Arquitetura em 1 minuto

```text
content/pt-br/<secao>/<topico>.md   ← fonte do guia (Markdown + frontmatter)
scripts/build-content.mts           ← valida e compila para dist/content/guide.json
src/content/                        ← schema (zod, só no build) e compilador
src/guide/                          ← árvore de tópicos, leitor (webview) e busca
src/study/                          ← progresso (globalState)
src/scaffold/ + templates/          ← templates e comando "Criar…"
src/inspector/                      ← scanner + regras puras + ponte com o VS Code
```

Princípios:

- **Lógica pura, sem `vscode`**: scanner, regras, compilador de conteúdo e manifesto de templates não importam `vscode` e são testados no vitest. A camada VS Code é fina.
- **Webview não confiável**: o HTML do conteúdo vem do markdown-it com `html: false`, a CSP usa nonce e toda mensagem da webview é validada em `src/guide/messages.ts`.
- **Nunca sobrescrever arquivos do usuário**: o scaffold oferece um diff quando o arquivo já existe.
- **Sem rede em tempo de execução** e sem telemetria.

## Escrever ou corrigir um tópico

1. Crie ou edite `content/pt-br/<secao>/<slug>.md`. Seções novas entram em `content/pt-br/secoes.yaml`.
2. Frontmatter (validado no build; campo desconhecido é erro):

   ```yaml
   ---
   title: Hooks
   description: Uma linha, até 200 caracteres.
   ordem: 1                      # posição dentro da seção
   nivel: intermediario          # basico | intermediario | avancado
   fonte: https://code.claude.com/docs/pt/hooks-guide
   revisadoEm: 2026-11-28        # data em que você conferiu com a fonte
   resumo: "Em 30 segundos…"
   checklist: ["Consigo…", "…"]
   flashcards:
     - { p: "Pergunta?", r: "Resposta." }
   templates: [hook-proteger-arquivos]   # ids de templates/manifest.json
   ---
   ```

3. Links entre tópicos usam caminho relativo para o `.md`, como `[Hooks](../automacao/hooks.md)`. Assim funcionam no GitHub e na extensão, e o build falha se o link estiver quebrado.
4. Rode `npm run build:content`.

**Regras de conteúdo:**

- Escreva com suas palavras, sem copiar trechos da documentação oficial, e sempre cite a `fonte`.
- Confira cada fato na fonte e atualize `revisadoEm`. O build avisa sobre tópicos com mais de 90 dias sem revisão.
- Nada de tokens, chaves, e-mails ou dados pessoais em exemplos: use `${MINHA_VAR}`, `<usuário>` e `exemplo.com`.
- Português do Brasil, direto e prático: o que é, quando usar, exemplo, armadilhas.

## Adicionar ao catálogo

O catálogo (página `/catalogo/` do site) lista skills, plugins, servidores MCP e ferramentas úteis. Cada item é um arquivo `content/pt-br/catalogo/<slug>.md`; copie o modelo de [.claude/skills/catalogar/modelo.md](.claude/skills/catalogar/modelo.md).

- `tipo`: `skill` | `plugin` | `mcp` | `subagente` | `comando` | `hook` | `ferramenta`
- `categoria`: `fluxo` | `desenvolvimento` | `design` | `dados` | `documentacao` | `integracao` | `seguranca` | `produtividade`
- `topicos`: ids dos tópicos relacionados (`extensoes/mcp`); o build falha se o tópico não existir ou se a `fonte` já estiver em outro item.
- O resumo e o corpo seguem as mesmas regras de conteúdo dos tópicos. Em "Cuidados", diga que permissões o item pede.

Com o Claude Code, `/catalogar <link>` faz tudo isso e valida. Para um link da documentação oficial, o mesmo comando atualiza o tópico correspondente.

## Adicionar um template

1. Coloque o arquivo em `templates/files/`. Placeholders usam `{{chave}}`; `${VAR}` passa intacto porque é sintaxe do Claude Code.
2. Registre em `templates/manifest.json` (destino por escopo: `project` e/ou `user`).
3. `npm test` valida o manifesto, os placeholders e se os templates JSON continuam válidos.

## Adicionar uma regra ao inspetor

1. Crie `src/inspector/rules/<regra>.ts` exportando uma função `Rule` (recebe o `Snapshot`, devolve `Finding[]`).
2. Registre em `src/inspector/rules/index.ts`.
3. Adicione casos em `test/unit/rules.test.ts`, positivos e negativos. Prefira deixar passar um caso duvidoso a gerar falso positivo.
4. Documente a regra na tabela do README.

## Commits e PRs

- Mensagens no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/): `feat:`, `fix:`, `docs(conteudo):`, `chore:`…
- O PR precisa de CI verde (lint, typecheck, testes unitários e de integração, build e empacotamento).
- Mudou algo visível? Atualize o `CHANGELOG.md` na seção "Não lançado".
