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
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/cortanaautomatizar-hub/claude-code-guia' }],
      customCss: [
        '@fontsource-variable/overpass',
        '@fontsource-variable/overpass-mono',
        './src/styles/theme.css',
      ],
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        Sidebar: './src/components/Sidebar.astro',
        PageTitle: './src/components/PageTitle.astro',
        Pagination: './src/components/Pagination.astro',
      },
      expressiveCode: {
        themes: ['github-dark-default', 'github-light-default'],
        styleOverrides: {
          borderRadius: '6px',
          codeFontFamily: 'var(--sl-font-mono)',
          uiFontFamily: 'var(--sl-font)',
          borderColor: 'var(--sl-color-hairline)',
          frames: { frameBoxShadowCssValue: 'none' },
        },
      },
      lastUpdated: false,
      sidebar: [
        ...secoes.map((/** @type {{id: string, label: string}} */ s) => ({
          label: s.label,
          items: [{ autogenerate: { directory: s.id } }],
        })),
        // Fora das linhas: o Sidebar.astro mostra links de topo como bloco neutro.
        { label: 'Catálogo', link: '/catalogo/' },
      ],
    }),
  ],
});
