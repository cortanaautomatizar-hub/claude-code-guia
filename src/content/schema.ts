// Schema do frontmatter dos tópicos. Usado só no build: a extensão nunca importa o zod.
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use o formato AAAA-MM-DD');
const httpsUrl = z.url().refine((u) => u.startsWith('https://'), 'a fonte precisa ser https');

export const topicFrontmatter = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1).max(200),
    ordem: z.number().int().nonnegative(),
    nivel: z.enum(['basico', 'intermediario', 'avancado']),
    fonte: httpsUrl,
    revisadoEm: isoDate,
    resumo: z.string().min(1),
    checklist: z.array(z.string().min(1)).default([]),
    flashcards: z.array(z.object({ p: z.string().min(1), r: z.string().min(1) })).default([]),
    templates: z.array(z.string().min(1)).default([]),
  })
  .strict();

export type TopicFrontmatter = z.infer<typeof topicFrontmatter>;

// Catálogo (content/<lang>/catalogo/*.md): skills, plugins, MCPs e ferramentas recomendadas.
export const CATALOG_TIPOS = ['skill', 'plugin', 'mcp', 'subagente', 'comando', 'hook', 'ferramenta'] as const;
export const CATALOG_CATEGORIAS = [
  'fluxo',
  'desenvolvimento',
  'design',
  'dados',
  'documentacao',
  'integracao',
  'seguranca',
  'produtividade',
] as const;

export const catalogItem = z
  .object({
    nome: z.string().min(1).max(80),
    tipo: z.enum(CATALOG_TIPOS),
    categoria: z.enum(CATALOG_CATEGORIAS),
    resumo: z.string().min(1).max(200),
    fonte: httpsUrl,
    oficial: z.boolean().default(false),
    instalacao: z.string().min(1).max(200).optional(),
    topicos: z.array(z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, 'use o id <secao>/<slug>')).default([]),
    tags: z.array(z.string().regex(/^[a-z0-9-]+$/, 'tags em kebab-case')).default([]),
    status: z.enum(['ativo', 'experimental', 'descontinuado']).default('ativo'),
    adicionadoEm: isoDate,
    revisadoEm: isoDate,
  })
  .strict();

export type CatalogFrontmatter = z.infer<typeof catalogItem>;

export const sectionsFile = z
  .array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string().min(1) }).strict())
  .min(1);
