// Converte ../content/pt-br (fonte única, também usada pela extensão) para o formato do Starlight.
// Gera src/content/docs/<secao>/<topico>.md; esses arquivos são ignorados pelo git.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from 'yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '../../content/pt-br');
const out = path.resolve(here, '../src/content/docs');
const REPO = 'https://github.com/cortanaautomatizar-hub/claude-code-guia';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** `[x](../secao/slug.md#a)` → `[x](/secao/slug/#a)`; `[x](slug.md)` → mesma seção. */
function rewriteLinks(body, secao) {
  return body.replace(/\]\((?:\.\/)?(?:\.\.\/([a-z0-9-]+)\/)?([a-z0-9-]+)\.md(#[^)]*)?\)/g, (_m, s, slug, hash = '') => `](/${s ?? secao}/${slug}/${hash})`);
}

const minutos = (fm, body) => Math.max(1, Math.ceil(`${fm.resumo} ${body}`.split(/\s+/).length / 200));

function render(fm, body, secao) {
  const parts = [
    `:::tip[Em 30 segundos]\n${fm.resumo}\n:::`,
    '',
    rewriteLinks(body.trim(), secao),
  ];
  if (fm.checklist?.length) {
    parts.push('', '## Exercícios: depois desta estação eu consigo…', '', ...fm.checklist.map((c) => `- [ ] ${c}`));
  }
  if (fm.flashcards?.length) {
    parts.push('', '## Teste-se', '', ...fm.flashcards.map((c) => `<details class="flashcard"><summary>${esc(c.p)}</summary>${esc(c.r)}</details>`));
  }
  if (fm.templates?.length) {
    parts.push('', `:::note[Mão na massa]\nA [extensão do VS Code](${REPO}#instalação) gera este arquivo pronto, comentado e sem sobrescrever o que já existe.\n:::`);
  }
  return parts.join('\n') + '\n';
}

const secoes = parse(await readFile(path.join(src, 'secoes.yaml'), 'utf8'));
let total = 0;
for (const { id } of secoes) {
  await rm(path.join(out, id), { recursive: true, force: true });
  await mkdir(path.join(out, id), { recursive: true });
  for (const file of (await readdir(path.join(src, id))).filter((f) => f.endsWith('.md'))) {
    const text = await readFile(path.join(src, id, file), 'utf8');
    const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text.replace(/\r\n/g, '\n'));
    if (!m) throw new Error(`${id}/${file}: sem frontmatter`);
    const fm = parse(m[1]);
    const front = stringify({
      title: fm.title,
      description: fm.description,
      sidebar: { order: fm.ordem },
      nivel: fm.nivel,
      minutos: minutos(fm, m[2]),
      revisadoEm: fm.revisadoEm,
      fonte: fm.fonte,
    });
    await writeFile(path.join(out, id, file), `---\n${front}---\n\n${render(fm, m[2], id)}`);
    total++;
  }
}
console.log(`✔ ${total} tópicos sincronizados em src/content/docs`);

// Catálogo: uma página só (/catalogo/), agrupada por categoria. A validação fica no build da raiz.
const CATEGORIAS = {
  fluxo: 'Fluxo de trabalho',
  desenvolvimento: 'Desenvolvimento',
  design: 'Design',
  dados: 'Dados',
  documentacao: 'Documentação',
  integracao: 'Integrações',
  seguranca: 'Segurança',
  produtividade: 'Produtividade',
};
const TIPOS = { skill: 'Skill', plugin: 'Plugin', mcp: 'MCP', subagente: 'Subagente', comando: 'Comando', hook: 'Hook', ferramenta: 'Ferramenta' };

const titulos = new Map();
for (const { id } of secoes) {
  for (const file of (await readdir(path.join(out, id))).filter((f) => f.endsWith('.md'))) {
    const fm = parse(/^---\n([\s\S]*?)\n---/.exec(await readFile(path.join(out, id, file), 'utf8'))[1]);
    titulos.set(`${id}/${file.replace(/\.md$/, '')}`, fm.title);
  }
}

const catDir = path.join(src, 'catalogo');
const itens = [];
for (const file of (await readdir(catDir).catch(() => [])).filter((f) => f.endsWith('.md')).sort()) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec((await readFile(path.join(catDir, file), 'utf8')).replace(/\r\n/g, '\n'));
  if (!m) throw new Error(`catalogo/${file}: sem frontmatter`);
  itens.push({ ...parse(m[1]), body: m[2].trim() });
}

function renderItem(it) {
  const selos = [`<span class="selo">${TIPOS[it.tipo] ?? esc(it.tipo)}</span>`];
  if (it.oficial) selos.push('<span class="selo selo-oficial">Oficial</span>');
  if (it.status && it.status !== 'ativo') selos.push(`<span class="selo">${esc(it.status)}</span>`);
  const parts = [`### ${esc(it.nome)}`, '', `<p class="catalogo-selos">${selos.join(' ')}</p>`, '', esc(it.resumo), ''];
  if (it.instalacao) parts.push('```bash', it.instalacao, '```', '');
  if (it.body) parts.push(it.body.replace(/^(#{1,3}) /gm, '#### '), '');
  const rel = (it.topicos ?? []).filter((t) => titulos.has(t)).map((t) => `[${titulos.get(t)}](/${t}/)`);
  const meta = [`[Fonte ↗](${it.fonte})`, ...(rel.length ? [`no guia: ${rel.join(', ')}`] : []), `revisado em ${it.revisadoEm.split('-').reverse().join('/')}`];
  parts.push(`<p class="catalogo-meta">${meta.join(' · ')}</p>`, '');
  return parts.join('\n');
}

const corpo = [
  'Skills, plugins, servidores MCP e ferramentas que valem a pena, com resumo próprio e link para a fonte. Itens de terceiros não são endossados pela Anthropic nem pelo guia: leia o que cada um pede de permissão antes de instalar.',
  '',
];
if (itens.length === 0) corpo.push(':::note\nO catálogo ainda está vazio.\n:::');
for (const [id, label] of Object.entries(CATEGORIAS)) {
  const grupo = itens.filter((i) => i.categoria === id).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  if (grupo.length) corpo.push(`## ${label}`, '', ...grupo.map(renderItem));
}
await rm(path.join(out, 'catalogo'), { recursive: true, force: true });
await mkdir(path.join(out, 'catalogo'), { recursive: true });
const catFront = stringify({ title: 'Catálogo', description: 'Skills, plugins, MCPs e ferramentas para o Claude Code, com resumo em português.', prev: false, next: false });
await writeFile(path.join(out, 'catalogo', 'index.md'), `---\n${catFront}---\n\n${corpo.join('\n')}\n`);
console.log(`✔ ${itens.length} ${itens.length === 1 ? "item" : "itens"} no catálogo`);
