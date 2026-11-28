// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

// A barra lateral segue content/pt-br/secoes.yaml, a mesma ordem da extensão.
const secoes = parse(readFileSync(new URL('../content/pt-br/secoes.yaml', import.meta.url), 'utf8'));

export default defineConfig({
  site: 'https://claude-code-guia.vercel.app',
  integrations: [
    starlight({
      title: 'Guia Claude Code',
      description: 'Guia comunitário e não oficial do Claude Code, em português.',
      defaultLocale: 'root',
      locales: { root: { label: 'Português', lang: 'pt-BR' } },
      favicon: '/favicon.svg',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/cortana-automatizar/claude-code-guia' }],
      customCss: ['./src/styles/theme.css'],
      lastUpdated: false,
      sidebar: secoes.map((/** @type {{id: string, label: string}} */ s) => ({
        label: s.label,
        items: [{ autogenerate: { directory: s.id } }],
      })),
    }),
  ],
});
