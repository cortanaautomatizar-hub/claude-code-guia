# Guia Claude Code: instruções para agentes

Guia do Claude Code em pt-BR com duas superfícies sobre o mesmo conteúdo (`content/pt-br/`, fonte única):
- Extensão VS Code (TypeScript, esbuild) na raiz: guia, templates e inspetor do `.claude/`.
- Site estático (Astro Starlight) em `site/`, projeto npm separado.

## Comandos
Extensão (raiz):
- `npm run build`: conteúdo + bundle (rode antes de F5 ou dos testes de integração)
- `npm test`: vitest (unitários, rápidos)
- `npm run lint && npm run typecheck`
- `npm run test:integration`: VS Code real com test/fixtures/projeto-quebrado

Site (`cd site`):
- `npm run dev` / `npm run build`: rodam `sync` antes (converte `../content/pt-br` para `src/content/docs/`)

## Arquitetura
- Lógica pura sem `import 'vscode'`: `src/content/`, `src/inspector/{scanner,rules,json,gitconfig}.ts`, `src/scaffold/manifest.ts`, `src/util/`. Teste tudo isso no vitest.
- Camada VS Code fina: `src/extension.ts`, `src/guide/*`, `src/inspector/{inspectorService,projectTree}.ts`, `src/scaffold/scaffoldCommand.ts`.
- `zod` e `markdown-it` só no build (`scripts/`); não importe no runtime da extensão.

## Regras
- Webview: nunca habilite HTML cru no markdown-it; valide toda mensagem em `src/guide/messages.ts`; mantenha a CSP com nonce.
- Scaffold nunca sobrescreve arquivo; destinos de template são relativos e sem `..`.
- Mensagens do inspetor nunca incluem o valor de um segredo.
- Conteúdo: escrito com palavras próprias, com `fonte` oficial e `revisadoEm` atualizados; sem dados pessoais.
- Strings de UI passam por `vscode.l10n.t`.
- Catálogo (`content/pt-br/catalogo/<slug>.md`): schema `catalogItem` em `src/content/schema.ts`, validado no `build:content` e publicado no site em `/catalogo/` pelo sync. Para registrar um item ou atualizar um tópico a partir da doc oficial, use `/catalogar <link ou resumo>`.
- Novo campo no frontmatter de `content/`: atualize `src/content/schema.ts` (extensão) e `site/scripts/sync-content.mjs` + `site/src/content.config.ts` (site).

## Site
- Nunca edite `site/src/content/docs/<secao>/`: é gerado pelo sync e ignorado pelo git. Edite `content/pt-br/`.
- Identidade visual (metrô: seções = linhas, tópicos = estações) está em `DESIGN.md`; público e restrições em `PRODUCT.md`. Siga os tokens `--lN`, não invente cores.
- Manter busca (Pagefind), tema claro/escuro e acessibilidade AA do Starlight; marcar o guia como não oficial.
- `site/` fica fora do eslint/prettier da raiz e do `.vsix` (`.vscodeignore`).
