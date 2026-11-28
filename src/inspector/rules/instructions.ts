import type { Finding, Rule } from '../types';

/** A doc oficial recomenda menos de 200 linhas por CLAUDE.md: arquivos longos reduzem a aderência. */
export const MAX_LINES = 200;
const INSTRUCTION_FILES = ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md'];

export const claudeMdSize: Rule = (snap) => {
  const out: Finding[] = [];
  for (const file of INSTRUCTION_FILES) {
    const text = snap.files.get(file);
    if (text === undefined) continue;
    const lines = text.split('\n').length;
    if (lines <= MAX_LINES) continue;
    out.push({
      ruleId: 'claude-md-grande',
      severity: 'info',
      file,
      line: 0,
      message: `${lines} linhas (recomendado: até ${MAX_LINES}). Arquivos longos gastam contexto e são seguidos com menos rigor; mova regras específicas para .claude/rules/ com \`paths\`.`,
      topic: 'fundamentos/claude-md',
    });
  }
  return out;
};

/** Com CLAUDE.md presente, o Claude Code não lê o AGENTS.md, a não ser que ele seja importado com @AGENTS.md. */
export const agentsMdShadowed: Rule = (snap) => {
  if (!snap.files.has('AGENTS.md')) return [];
  const claude = ['CLAUDE.md', 'CLAUDE.local.md', '.claude/CLAUDE.md'].filter((f) => snap.files.has(f));
  if (claude.length === 0) return [];
  if (claude.some((f) => /@(\.\/)?AGENTS\.md\b/.test(snap.files.get(f) ?? ''))) return [];
  return [
    {
      ruleId: 'agents-md-ignorado',
      severity: 'info',
      file: 'AGENTS.md',
      line: 0,
      message: `Existe ${claude.join(' e ')}, então o Claude Code não lê este AGENTS.md. Para usar os dois, adicione a linha "@AGENTS.md" no CLAUDE.md.`,
      topic: 'fundamentos/claude-md',
    },
  ];
};
