// Converte ../content/pt-br (fonte única, também usada pela extensão) para o formato do Starlight.
// Gera src/content/docs/<secao>/<topico>.md; esses arquivos são ignorados pelo git.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from 'yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '../../content/pt-br');
const out = path.resolve(here, '../src/content/docs');
const REPO = 'https://github.com/cortana-automatizar/claude-code-guia';
const NIVEL = { basico: '🟢 Básico', intermediario: '🟡 Intermediário', avancado: '🔴 Avançado' };

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dataBR = (iso) => iso.split('-').reverse().join('/');

/** `[x](../secao/slug.md#a)` → `[x](/secao/slug/#a)`; `[x](slug.md)` → mesma seção. */
function rewriteLinks(body, secao) {
  return body.replace(/\]\((?:\.\/)?(?:\.\.\/([a-z0-9-]+)\/)?([a-z0-9-]+)\.md(#[^)]*)?\)/g, (_m, s, slug, hash = '') => `](/${s ?? secao}/${slug}/${hash})`);
}

function render(fm, body, secao) {
  const words = `${fm.resumo} ${body}`.split(/\s+/).length;
  const parts = [
    `<p class="meta-topico">${NIVEL[fm.nivel]} · ${Math.max(1, Math.ceil(words / 200))} min de leitura · revisado em ${dataBR(fm.revisadoEm)} · <a href="${fm.fonte}">fonte oficial ↗</a></p>`,
    '',
    `:::tip[Em 30 segundos]\n${fm.resumo}\n:::`,
    '',
    rewriteLinks(body.trim(), secao),
  ];
  if (fm.checklist?.length) {
    parts.push('', '## Depois deste tópico eu consigo…', '', ...fm.checklist.map((c) => `- [ ] ${c}`));
  }
  if (fm.flashcards?.length) {
    parts.push('', '## Teste-se', '', ...fm.flashcards.map((c) => `<details class="flashcard"><summary>${esc(c.p)}</summary>${esc(c.r)}</details>`));
  }
  if (fm.templates?.length) {
    parts.push('', `:::note[Crie no seu projeto]\nA [extensão do VS Code](${REPO}#instalação) gera este arquivo pronto, comentado e sem sobrescrever o que já existe.\n:::`);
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
    const front = stringify({ title: fm.title, description: fm.description, sidebar: { order: fm.ordem } });
    await writeFile(path.join(out, id, file), `---\n${front}---\n\n${render(fm, m[2], id)}`);
    total++;
  }
}
console.log(`✔ ${total} tópicos sincronizados em src/content/docs`);
