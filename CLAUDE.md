# Guia Claude Code: instruções para agentes

Extensão VS Code (TypeScript, esbuild) que ensina e inspeciona configurações do Claude Code. Público e conteúdo em pt-BR.

## Comandos
- `npm run build`: conteúdo + bundle (rode antes de F5 ou dos testes de integração)
- `npm test`: vitest (unitários, rápidos)
- `npm run lint && npm run typecheck`
- `npm run test:integration`: VS Code real com test/fixtures/projeto-quebrado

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
