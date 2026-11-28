import { describe, expect, it } from 'vitest';
import { compileCatalogItem } from '../../src/content/catalog';
import { ContentError } from '../../src/content/compile';

const valid = `---
nome: Exemplo
tipo: plugin
categoria: fluxo
resumo: Faz algo útil.
fonte: https://example.com/exemplo
topicos: [extensoes/skills]
tags: [tdd]
adicionadoEm: 2026-11-28
revisadoEm: 2026-11-28
---

## Quando usar
Sempre.
`;

describe('compileCatalogItem', () => {
  it('aceita item válido e aplica os padrões', () => {
    const item = compileCatalogItem('x.md', 'exemplo', valid);
    expect(item).toMatchObject({
      slug: 'exemplo',
      tipo: 'plugin',
      oficial: false,
      status: 'ativo',
    });
    expect(item.topicos).toEqual(['extensoes/skills']);
    expect(item.body).toContain('Quando usar');
  });

  it('rejeita campo desconhecido, fonte http, tipo inválido e resumo longo', () => {
    expect(() => compileCatalogItem('x.md', 'e', '# nada')).toThrow(ContentError);
    expect(() =>
      compileCatalogItem('x.md', 'e', valid.replace('tags:', 'extra: 1\ntags:')),
    ).toThrow(/extra/);
    expect(() =>
      compileCatalogItem('x.md', 'e', valid.replace('https://example', 'http://example')),
    ).toThrow(/https/);
    expect(() =>
      compileCatalogItem('x.md', 'e', valid.replace('tipo: plugin', 'tipo: app')),
    ).toThrow(/tipo/);
    expect(() =>
      compileCatalogItem('x.md', 'e', valid.replace('Faz algo útil.', 'a'.repeat(201))),
    ).toThrow(/resumo/);
  });

  it('rejeita id de tópico e slug fora do padrão', () => {
    expect(() =>
      compileCatalogItem('x.md', 'e', valid.replace('[extensoes/skills]', '[skills]')),
    ).toThrow(/topicos/);
    expect(() => compileCatalogItem('x.md', 'Exemplo', valid)).toThrow(/kebab/);
  });
});
