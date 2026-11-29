# Guia Claude Code (não oficial)

Aprenda e configure o **Claude Code** sem sair do VS Code, em português.

- 📚 **Guia navegável:** 17 tópicos em 6 seções, do básico aos hooks e ao modo headless, mais um catálogo de plugins recomendados. Offline e com busca.
- 🧩 **Templates:** crie `CLAUDE.md`, skills, subagentes, comandos, hooks, `settings.json` e `.mcp.json` a partir de modelos comentados. Nenhum arquivo existente é sobrescrito.
- 🔍 **Inspetor do `.claude/`:** mostra o que o projeto tem configurado e aponta problemas reais, com link para a explicação no guia.
- ✅ **Estudo ativo:** status por tópico, checklist "depois deste tópico eu consigo…" e flashcards, com o progresso sincronizado pelo Settings Sync.

> Projeto comunitário, **sem vínculo com a Anthropic**. "Claude" e "Claude Code" são marcas da Anthropic. O conteúdo resume a [documentação oficial](https://code.claude.com/docs/pt/overview) com outras palavras e cita a fonte em cada tópico. Na dúvida, a documentação oficial vale.

## Instalação

**Pelo Marketplace:** procure "Guia Claude Code" na aba de extensões do VS Code. Também está no [Open VSX](https://open-vsx.org), para VSCodium, Cursor e similares.

**Por arquivo `.vsix`**, sem precisar de administrador (útil em máquinas corporativas):

1. Baixe o `.vsix` da [página de releases](https://github.com/cortanaautomatizar-hub/claude-code-guia/releases).
2. No VS Code: `Extensões` → `…` → `Instalar do VSIX…`, ou no terminal:
   ```bash
   code --install-extension claude-code-guia-0.1.0.vsix
   ```

Requer VS Code 1.95 ou mais recente.

## Como usar

| Quero… | Faça |
|---|---|
| Estudar | Clique no ícone **Guia Claude Code** na barra lateral → **Tópicos** |
| Buscar | `Ctrl/Cmd+Shift+P` → **Guia Claude Code: Buscar no guia** (busca sem acento: "configuracao" acha "configuração") |
| Criar um arquivo | **Guia Claude Code: Criar arquivo do Claude Code…**, ou o botão `+` na aba **Este projeto** |
| Revisar a configuração | Aba **Este projeto**. Os problemas também aparecem no painel **Problemas** do VS Code, com o quick fix "Ver no Guia Claude Code" |

### O que o inspetor verifica

| Regra | Severidade |
|---|---|
| JSON inválido em `settings.json`, `settings.local.json` e `.mcp.json` (comentários e vírgulas finais incluídos) | erro |
| Subagente que o Claude Code vai ignorar: sem `name`/`description`, `---` fora da 1ª linha, `name` com `:` | erro |
| Skill sem `description` ou com frontmatter fora da 1ª linha | aviso |
| `settings.local.json` / `CLAUDE.local.md` fora do `.gitignore` (considera também o excludes global do git) | aviso |
| Possível segredo literal (tokens do GitHub, AWS, Slack, Google, OpenAI e Anthropic, JWT, chaves `*_TOKEN`/`*_KEY`) | aviso |
| Hook apontando para um script que não existe | aviso |
| `CLAUDE.md` com mais de 200 linhas | info |
| `AGENTS.md` ignorado porque existe `CLAUDE.md` sem `@AGENTS.md` | info |

O inspetor **nunca mostra o valor** de um segredo encontrado, só o caminho da chave.

## Privacidade

- Sem telemetria e sem chamadas de rede: tudo roda localmente e o guia vem embutido.
- O único conteúdo remoto é o schema JSON dos settings (`json.schemastore.org`), baixado pelo próprio VS Code para autocomplete.
- O progresso de estudo fica no armazenamento da extensão no VS Code.

## Contribuir

Correções de conteúdo são as contribuições mais valiosas: o Claude Code muda rápido. Veja o [CONTRIBUTING.md](CONTRIBUTING.md). Para rodar localmente:

```bash
npm install
npm run build     # compila conteúdo + extensão
npm test          # testes unitários
# F5 no VS Code abre uma janela com a extensão carregada
```

## Licença

- Código: [MIT](LICENSE)
- Conteúdo do guia (`content/`): [CC BY 4.0](content/LICENSE)
