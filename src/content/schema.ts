// Schema do frontmatter dos tópicos. Usado só no build: a extensão nunca importa o zod.
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use o formato AAAA-MM-DD');

export const topicFrontmatter = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1).max(200),
    ordem: z.number().int().nonnegative(),
    nivel: z.enum(['basico', 'intermediario', 'avancado']),
    fonte: z.url().refine((u) => u.startsWith('https://'), 'a fonte precisa ser https'),
    revisadoEm: isoDate,
    resumo: z.string().min(1),
    checklist: z.array(z.string().min(1)).default([]),
    flashcards: z.array(z.object({ p: z.string().min(1), r: z.string().min(1) })).default([]),
    templates: z.array(z.string().min(1)).default([]),
  })
  .strict();

export type TopicFrontmatter = z.infer<typeof topicFrontmatter>;

export const sectionsFile = z
  .array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string().min(1) }).strict())
  .min(1);
