// Valida um item do catálogo (content/<lang>/catalogo/<slug>.md). Função pura: testada no vitest.
import { parse as parseYaml } from 'yaml';
import { splitFrontmatter } from '../util/frontmatter';
import { ContentError } from './compile';
import { catalogItem, type CatalogFrontmatter } from './schema';

export interface CatalogEntry extends CatalogFrontmatter {
  slug: string;
  /** Corpo Markdown (opcional): "Quando usar", "Cuidados". */
  body: string;
}

export function compileCatalogItem(file: string, slug: string, source: string): CatalogEntry {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new ContentError(file, 'nome de arquivo precisa ser kebab-case');
  const { raw, body } = splitFrontmatter(source);
  if (raw === undefined) throw new ContentError(file, 'frontmatter ausente');

  let data: unknown;
  try {
    data = parseYaml(raw);
  } catch (err) {
    throw new ContentError(file, `YAML inválido: ${(err as Error).message}`);
  }
  const parsed = catalogItem.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.') || '(raiz)'}: ${i.message}`);
    throw new ContentError(file, `frontmatter inválido\n  ${issues.join('\n  ')}`);
  }
  return { slug, ...parsed.data, body: body.trim() };
}
