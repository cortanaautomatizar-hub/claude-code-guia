import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Campos extras vêm de ../content (via scripts/sync-content.mjs) e alimentam a placa da estação.
export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        nivel: z.enum(['basico', 'intermediario', 'avancado']).optional(),
        minutos: z.number().optional(),
        revisadoEm: z
          .union([z.string(), z.date()])
          .transform((v) => (typeof v === 'string' ? v : v.toISOString().slice(0, 10)))
          .optional(),
        fonte: z.string().url().optional(),
      }),
    }),
  }),
};
