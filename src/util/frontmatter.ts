// Separa o frontmatter YAML (entre linhas `---`) do corpo de um Markdown.
// Não interpreta o YAML: quem chama decide o parser (o build usa `yaml`, o inspetor usa um leitor simples).

export interface SplitResult {
  /** Texto YAML bruto, ou undefined se o arquivo não tem frontmatter. */
  raw: string | undefined;
  body: string;
  /** Linha (0-based) onde o corpo começa. */
  bodyLine: number;
}

export function splitFrontmatter(source: string): SplitResult {
  const text = source.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) {
    return { raw: undefined, body: text, bodyLine: 0 };
  }
  const end = text.indexOf('\n---', 4);
  if (end === -1) {
    return { raw: undefined, body: text, bodyLine: 0 };
  }
  const afterFence = text.indexOf('\n', end + 4);
  const raw = text.slice(4, end);
  const body = afterFence === -1 ? '' : text.slice(afterFence + 1);
  const bodyLine = raw.split('\n').length + 2;
  return { raw, body, bodyLine };
}

/**
 * Lê só as chaves de primeiro nível no formato `chave: valor` (suficiente para
 * `name`/`description` de skills e agents). Valores em bloco (`|`, `>`) contam como presentes.
 */
export function readTopLevelKeys(raw: string): Map<string, string> {
  const keys = new Map<string, string>();
  for (const line of raw.split('\n')) {
    const m = /^([A-Za-z_][\w-]*):(.*)$/.exec(line);
    if (!m || m[1] === undefined) continue;
    const value = (m[2] ?? '').trim().replace(/^(['"])(.*)\1$/, '$2');
    keys.set(m[1], value);
  }
  return keys;
}
