import { lineAt, parseStrictJson, walkStrings } from '../json';
import { SETTINGS_FILES } from '../scanner';
import type { Finding, Rule } from '../types';

/** Padrões de tokens conhecidos. O valor encontrado NUNCA vai para a mensagem. */
const TOKEN_PATTERNS: Array<[string, RegExp]> = [
  ['chave da Anthropic', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['chave estilo OpenAI', /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}/],
  ['token do GitHub', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/],
  ['chave da AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['token do Slack', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['chave do Google', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['token do Supabase/JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
];

const SECRET_KEY = /(token|secret|password|passwd|api[_-]?key|authorization|credential)/i;

export function detectSecret(value: string, keyPath: string[]): string | undefined {
  for (const [label, re] of TOKEN_PATTERNS) if (re.test(value)) return label;
  const key = keyPath[keyPath.length - 1] ?? '';
  const literal = value.replace(/\$\{[^}]*\}/g, '').replace(/^(Bearer|Basic|Token)\s+/i, '').trim();
  if (SECRET_KEY.test(key) && !value.includes('${') && literal.length >= 12 && !/\s/.test(literal)) {
    return `valor literal em "${key}"`;
  }
  return undefined;
}

export const literalSecrets: Rule = (snap) => {
  const out: Finding[] = [];
  for (const file of [...SETTINGS_FILES, '.mcp.json']) {
    const text = snap.files.get(file);
    if (text === undefined) continue;
    const { root } = parseStrictJson(text);
    const local = file.endsWith('.local.json');
    walkStrings(root, (value, path, node) => {
      const kind = detectSecret(value, path);
      if (!kind) return;
      out.push({
        ruleId: 'segredo-literal',
        severity: local ? 'info' : 'warning',
        file,
        line: lineAt(text, node.offset),
        message:
          `Possível segredo (${kind}) em ${path.join('.')}. ` +
          (local
            ? 'O arquivo é local, mas prefira variáveis de ambiente.'
            : 'Este arquivo costuma ir para o git: troque por uma variável de ambiente, ex.: "${MEU_TOKEN}", e revogue o token se ele já foi commitado.'),
        topic: file === '.mcp.json' ? 'extensoes/mcp' : 'configuracao/settings-e-permissoes',
      });
    });
  }
  return out;
};
