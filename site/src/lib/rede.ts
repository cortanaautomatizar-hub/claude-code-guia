// A "rede": cada seção é uma linha numerada; cada tópico, uma estação.
// A ordem das linhas vem de content/pt-br/secoes.yaml (a mesma da extensão).
import { getCollection } from 'astro:content';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export interface Estacao {
  id: string;
  title: string;
  href: string;
}
export interface Linha {
  n: number;
  id: string;
  label: string;
  estacoes: Estacao[];
}

const secoes: Array<{ id: string; label: string }> = parse(
  readFileSync(path.resolve(process.cwd(), '../content/pt-br/secoes.yaml'), 'utf8'),
);

export async function getRede(): Promise<Linha[]> {
  const docs = await getCollection('docs');
  return secoes.map((s, i) => ({
    n: i + 1,
    id: s.id,
    label: s.label,
    estacoes: docs
      .filter((d) => d.id.startsWith(`${s.id}/`))
      .sort((a, b) => (a.data.sidebar.order ?? 0) - (b.data.sidebar.order ?? 0))
      .map((d) => ({ id: d.id, title: d.data.title, href: `/${d.id}/` })),
  }));
}

/** Linha da página atual, a partir do caminho (/secao/slug/). */
export function linhaDoCaminho(rede: Linha[], pathname: string): Linha | undefined {
  const secao = pathname.split('/').filter(Boolean)[0];
  return rede.find((l) => l.id === secao);
}

export const NIVEL: Record<string, string> = {
  basico: 'Básico',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export const dataBR = (iso: string) => iso.split('-').reverse().join('/');
