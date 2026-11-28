import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadManifest, render, scopesOf, validatePlaceholder } from '../../src/scaffold/manifest';

const root = path.resolve(import.meta.dirname, '../..');
const manifest = loadManifest(JSON.parse(readFileSync(path.join(root, 'templates/manifest.json'), 'utf8')));

describe('templates/manifest.json', () => {
  it('todo src existe', () => {
    for (const t of manifest) for (const f of t.files) expect(existsSync(path.join(root, 'templates', f.src)), f.src).toBe(true);
  });

  it('todo placeholder usado nos destinos está declarado', () => {
    for (const t of manifest) {
      const keys = new Set(t.placeholders.map((p) => p.key));
      for (const f of t.files) {
        for (const dest of Object.values(f.dest)) {
          for (const [, key] of dest!.matchAll(/\{\{(\w+)\}\}/g)) expect(keys.has(key!), `${t.id}: ${key}`).toBe(true);
        }
      }
    }
  });

  it('templates JSON continuam JSON válido depois do render', () => {
    for (const t of manifest) {
      for (const f of t.files.filter((f) => f.src.endsWith('.json'))) {
        const text = render(readFileSync(path.join(root, 'templates', f.src), 'utf8'), {});
        expect(() => JSON.parse(text), f.src).not.toThrow();
      }
    }
  });

  it('hook só existe no escopo de projeto', () => {
    expect(scopesOf(manifest.find((t) => t.id === 'hook-proteger-arquivos')!)).toEqual(['project']);
    expect(scopesOf(manifest.find((t) => t.id === 'skill')!)).toEqual(['project', 'user']);
  });
});

describe('render', () => {
  it('troca {{chave}} e preserva ${VAR} do Claude Code', () => {
    expect(render('{{nome}} ${CLAUDE_PROJECT_DIR} {{ nome }} {{falta}}', { nome: 'x' })).toBe('x ${CLAUDE_PROJECT_DIR} x {{falta}}');
  });
});

describe('loadManifest', () => {
  const base = { id: 'a', label: 'A', description: 'd', files: [{ src: 's', dest: { project: 'x' } }] };
  it('rejeita dest absoluto ou com ..', () => {
    expect(() => loadManifest([{ ...base, files: [{ src: 's', dest: { project: '/etc/x' } }] }])).toThrow(/relativo/);
    expect(() => loadManifest([{ ...base, files: [{ src: 's', dest: { project: 'a/../../x' } }] }])).toThrow(/relativo/);
  });
  it('rejeita id duplicado', () => expect(() => loadManifest([base, base])).toThrow(/duplicado/));
});

it('validatePlaceholder', () => {
  const p = { key: 'nome', prompt: '', pattern: '^[a-z-]+$', patternMessage: 'ruim' };
  expect(validatePlaceholder(p, 'ok-nome')).toBeUndefined();
  expect(validatePlaceholder(p, 'Ruim')).toBe('ruim');
  expect(validatePlaceholder(p, '  ')).toBe('Campo obrigatório');
});
