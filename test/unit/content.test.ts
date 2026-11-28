import { describe, expect, it } from 'vitest';
import { compileTopic, ContentError, daysSince, resolveInternalLink } from '../../src/content/compile';

const valid = `---
title: Hooks
description: Automatize ações.
ordem: 1
nivel: intermediario
fonte: https://code.claude.com/docs/en/hooks
revisadoEm: 2026-11-28
resumo: Hooks rodam comandos em eventos.
checklist: [Criar um hook]
flashcards:
  - { p: "Qual exit code bloqueia?", r: "2" }
---

Veja [skills](../extensoes/skills.md) e [outro](irmao.md). <script>alert(1)</script>

[externo](https://example.com)
`;

describe('compileTopic', () => {
  it('compila metadados, links internos e externos', () => {
    const { topic, links } = compileTopic('x.md', 'automacao', 'hooks', valid);
    expect(topic.id).toBe('automacao/hooks');
    expect(topic.flashcards).toEqual([{ p: 'Qual exit code bloqueia?', r: '2' }]);
    expect(topic.templates).toEqual([]);
    expect(links).toEqual(['extensoes/skills', 'automacao/irmao']);
    expect(topic.html).toContain('data-topic="extensoes/skills"');
    expect(topic.html).toContain('data-external="true"');
    expect(topic.minutos).toBeGreaterThanOrEqual(1);
  });

  it('não transforma nomes de arquivo .md em links', () => {
    const { topic } = compileTopic('x.md', 'a', 'b', valid.replace('<script>', 'CLAUDE.md e SKILL.md <script>'));
    expect(topic.html).toContain('CLAUDE.md e SKILL.md');
    expect(topic.html).not.toContain('href="http://CLAUDE.md"');
  });

  it('escapa HTML cru (base da segurança da webview)', () => {
    const { topic } = compileTopic('x.md', 'a', 'b', valid);
    expect(topic.html).not.toContain('<script>');
    expect(topic.html).toContain('&lt;script&gt;');
  });

  it('rejeita frontmatter ausente, campo desconhecido e fonte http', () => {
    expect(() => compileTopic('x.md', 'a', 'b', '# sem frontmatter')).toThrow(ContentError);
    expect(() => compileTopic('x.md', 'a', 'b', valid.replace('ordem: 1', 'ordem: 1\nextra: 1'))).toThrow(/extra/);
    expect(() => compileTopic('x.md', 'a', 'b', valid.replace('https://code', 'http://code'))).toThrow(/https/);
  });
});

describe('resolveInternalLink', () => {
  it.each([
    ['../hooks/hooks.md', 'hooks/hooks'],
    ['./skills.md#campos', 'atual/skills'],
    ['https://x.dev/a.md', undefined],
    ['imagem.png', undefined],
  ])('%s → %s', (href, expected) => expect(resolveInternalLink(href, 'atual')).toBe(expected));
});

it('daysSince', () => {
  expect(daysSince('2026-11-01', new Date('2026-11-28T12:00:00Z'))).toBe(27);
});
