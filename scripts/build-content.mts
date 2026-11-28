// Compila content/<lang>/**.md em dist/content/guide.json.
// Falha (exit 1) em frontmatter inválido, link interno quebrado, template inexistente
// ou item do catálogo inválido (content/<lang>/catalogo/*.md).
// Avisa (sem falhar) sobre tópicos sem revisão há mais de STALE_DAYS dias.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { compileCatalogItem, type CatalogEntry } from '../src/content/catalog';
import { compileTopic, ContentError, daysSince } from '../src/content/compile';
import { sectionsFile } from '../src/content/schema';
import type { Guide, Topic } from '../src/content/types';
import { loadManifest } from '../src/scaffold/manifest';

const LANG = 'pt-br';
const STALE_DAYS = 90;
const CATALOG_DIR = 'catalogo';
const root = path.resolve(import.meta.dirname, '..');
const contentDir = path.join(root, 'content', LANG);
const outFile = path.join(root, 'dist', 'content', 'guide.json');

async function main(): Promise<void> {
  const sections = sectionsFile.parse(
    parseYaml(await readFile(path.join(contentDir, 'secoes.yaml'), 'utf8')),
  );
  const manifest = loadManifest(
    JSON.parse(await readFile(path.join(root, 'templates', 'manifest.json'), 'utf8')),
  );
  const templateIds = new Set(manifest.map((t) => t.id));

  const topics: Topic[] = [];
  const errors: string[] = [];
  const pendingLinks: Array<{ from: string; to: string }> = [];

  for (const section of sections) {
    const dir = path.join(contentDir, section.id);
    let files: string[];
    try {
      files = (await readdir(dir)).filter((f) => f.endsWith('.md')).sort();
    } catch {
      errors.push(`seção "${section.id}" está em secoes.yaml mas a pasta não existe`);
      continue;
    }
    for (const file of files) {
      const rel = path.relative(root, path.join(dir, file));
      try {
        const { topic, links } = compileTopic(
          rel,
          section.id,
          file.replace(/\.md$/, ''),
          await readFile(path.join(dir, file), 'utf8'),
        );
        for (const t of topic.templates) {
          if (!templateIds.has(t))
            errors.push(`${rel}: template "${t}" não existe em templates/manifest.json`);
        }
        links.forEach((to) => pendingLinks.push({ from: rel, to }));
        topics.push(topic);
      } catch (err) {
        errors.push(err instanceof ContentError ? err.message : String(err));
      }
    }
  }

  const ids = new Set(topics.map((t) => t.id));
  for (const { from, to } of pendingLinks) {
    if (!ids.has(to)) errors.push(`${from}: link para tópico inexistente "${to}"`);
  }

  // Catálogo: só validado por enquanto (não entra no guide.json da extensão).
  const catalog = await loadCatalog(ids, errors);

  if (errors.length > 0) {
    console.error(`✖ ${errors.length} erro(s) no conteúdo:\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }

  const today = new Date();
  for (const t of topics) {
    const age = daysSince(t.revisadoEm, today);
    if (age > STALE_DAYS)
      console.warn(`⚠ ${t.id}: revisado há ${age} dias; confira a fonte oficial (${t.fonte})`);
  }
  for (const c of catalog) {
    const age = daysSince(c.revisadoEm, today);
    if (age > STALE_DAYS)
      console.warn(`⚠ catalogo/${c.slug}: revisado há ${age} dias; confira a fonte (${c.fonte})`);
  }

  const order = new Map(sections.map((s, i) => [s.id, i]));
  topics.sort((a, b) => order.get(a.secao)! - order.get(b.secao)! || a.ordem - b.ordem);

  const guide: Guide = { lang: LANG, sections, topics };
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify(guide));
  console.log(
    `✔ ${topics.length} tópicos em ${sections.length} seções → ${path.relative(root, outFile)}`,
  );
  console.log(`✔ ${catalog.length} ${catalog.length === 1 ? 'item' : 'itens'} no catálogo`);
}

async function loadCatalog(topicIds: Set<string>, errors: string[]): Promise<CatalogEntry[]> {
  const dir = path.join(contentDir, CATALOG_DIR);
  let files: string[];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith('.md')).sort();
  } catch {
    return []; // pasta opcional
  }
  const items: CatalogEntry[] = [];
  const fontes = new Map<string, string>();
  for (const file of files) {
    const rel = path.relative(root, path.join(dir, file));
    try {
      const item = compileCatalogItem(
        rel,
        file.replace(/\.md$/, ''),
        await readFile(path.join(dir, file), 'utf8'),
      );
      for (const t of item.topicos) {
        if (!topicIds.has(t)) errors.push(`${rel}: tópico relacionado inexistente "${t}"`);
      }
      const fonte = item.fonte.replace(/\/+$/, '').toLowerCase();
      const dup = fontes.get(fonte);
      if (dup) errors.push(`${rel}: mesma fonte que ${dup}`);
      else fontes.set(fonte, rel);
      items.push(item);
    } catch (err) {
      errors.push(err instanceof ContentError ? err.message : String(err));
    }
  }
  return items;
}

await main();
