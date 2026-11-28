# Instruções do projeto

<!--
  O Claude lê este arquivo no início de cada sessão.
  Regras: curto, específico e verificável. Corte o que o Claude já faria sem você pedir.
  Para regras longas por área, use .claude/rules/*.md ou importe arquivos com @caminho.
-->

## Visão geral
- O que o projeto faz em 1–2 frases.
- Stack principal: <linguagem, framework, banco>.

## Comandos
- Instalar: `npm install`
- Rodar: `npm run dev`
- Testar: `npm test`
- Lint/format: `npm run lint`

## Convenções
- <ex.: TypeScript strict; nada de `any`>
- <ex.: componentes em src/components, um por arquivo>
- <ex.: mensagens de commit no padrão Conventional Commits>

## Cuidados
- Nunca commitar `.env`, chaves ou dados de clientes.
- Antes de mudanças difíceis de desfazer (migração, deploy, apagar arquivos), mostrar o plano e esperar confirmação.
