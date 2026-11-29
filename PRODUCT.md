# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primário: desenvolvedor brasileiro **começando** no Claude Code. Ainda não usa a ferramenta ou está nos primeiros dias, e prefere aprender em português. Chega com uma pergunta concreta ("como instalo?", "o que é CLAUDE.md?", "como bloqueio o .env?") e quer a resposta aplicável ao próprio projeto.

## Product Purpose

Guia comunitário e não oficial do Claude Code em pt-BR, em duas superfícies que compartilham o mesmo conteúdo (`content/pt-br/`): um site público e uma extensão do VS Code.

Sucesso para quem visita o site:
1. **Configurar o projeto certo:** sair com CLAUDE.md, permissões e hooks corretos no próprio repositório.
2. **Voltar como referência:** usar o site como consulta rápida quando surgir uma dúvida.
3. **Instalar a extensão do VS Code:** o site leva à extensão, que traz o guia offline, templates e o inspetor.

## Positioning

Única referência estruturada do Claude Code escrita originalmente em português, com conteúdo didático (resumo de 30 segundos, checklist do que você passa a conseguir fazer, flashcards). É conectada a uma extensão que aplica o aprendizado no projeto: gera os arquivos e aponta erros reais de configuração.

## Operating Context

- O leitor costuma estar com o terminal ou o VS Code aberto ao lado, copiando comandos e trechos de JSON.
- O conteúdo cita a documentação oficial em pt (`code.claude.com/docs/pt/...`) em cada tópico, com data de revisão.
- O site é estático (Astro Starlight), com deploy previsto na Vercel. A extensão é distribuída pelo Marketplace, pelo Open VSX e por `.vsix`, e funciona em máquinas corporativas sem administrador.

## Capabilities and Constraints

- 17 tópicos em 6 seções, mais o catálogo de plugins (Começando, Fundamentos, Configuração, Extensões, Automação, Fluxos de trabalho). A ordem vem de `content/pt-br/secoes.yaml`.
- Cada tópico tem: nível (básico, intermediário ou avançado), tempo de leitura, data de revisão, fonte oficial, resumo, corpo, checklist, flashcards e, opcionalmente, um template que a extensão gera.
- Busca (Pagefind), navegação lateral e tema claro/escuro vêm do Starlight e precisam continuar funcionando.
- Sem backend, login ou analytics.
- Decisão em aberto: domínio próprio (por enquanto `claude-code-guia.vercel.app`).

## Brand Commitments

- Nome: "Guia Claude Code", sempre marcado como **não oficial**, sem o logo nem a identidade da Anthropic.
- Identidade visual livre: o âmbar e o ícone atuais eram provisórios.
- Voz: português do Brasil, direto, prático e sem jargão desnecessário. Formato: o que é, quando usar, exemplo e armadilhas.

## Evidence on Hand

- Conteúdo real: `content/pt-br/**` (17 tópicos e o catálogo, revisados em 28/11/2026).
- Não há depoimentos, número de usuários, estrelas nem métricas. **Não inventar.**

## Product Principles

1. **Aplicável no projeto, não só legível:** cada página termina em algo que o leitor faz no próprio repositório.
2. **Honestidade sobre a fonte:** não oficial, sempre com link e data de revisão.
3. **Português primeiro:** escrito em português, e não traduzido.
4. **Consulta rápida:** o leitor que volta acha a resposta em segundos.

## Accessibility & Inclusion

WCAG 2.1 AA: contraste, foco visível, navegação por teclado e respeito a `prefers-reduced-motion`. Leitura confortável em celular, porque muitos leem no trem ou no ônibus.
