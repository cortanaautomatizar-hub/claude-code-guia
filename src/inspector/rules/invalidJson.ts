import { lineAt, parseStrictJson } from '../json';
import { SETTINGS_FILES } from '../scanner';
import type { Finding, Rule } from '../types';

const JSON_FILES = [...SETTINGS_FILES, '.mcp.json'];

export const invalidJson: Rule = (snap) => {
  const out: Finding[] = [];
  for (const file of JSON_FILES) {
    const text = snap.files.get(file);
    if (text === undefined) continue;
    const { errors } = parseStrictJson(text);
    const first = errors[0];
    if (!first) continue;
    out.push({
      ruleId: 'json-invalido',
      severity: 'error',
      file,
      line: lineAt(text, first.offset),
      message: `JSON inválido (${first.message}). O Claude Code ignora o arquivo inteiro; comentários e vírgulas finais não são aceitos.`,
      topic: file === '.mcp.json' ? 'extensoes/mcp' : 'configuracao/settings-e-permissoes',
    });
  }
  return out;
};
