import type { Rule } from '../types';

export const missingHookScript: Rule = (snap) =>
  snap.hooks
    .filter((h) => h.script && h.scriptExists === false)
    .map((h) => ({
      ruleId: 'hook-script-ausente',
      severity: 'warning' as const,
      file: h.file,
      line: h.line,
      message: `Hook ${h.event} aponta para "${h.script}", que não existe no projeto. O hook vai falhar a cada execução.`,
      topic: 'automacao/hooks',
    }));
