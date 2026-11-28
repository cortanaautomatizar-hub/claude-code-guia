// Cada regra recebe o Snapshot e devolve achados. Para criar uma regra nova:
// 1) escreva a função neste diretório; 2) adicione em `rules`; 3) crie fixture + teste em test/unit/rules.test.ts.
import type { Rule, Snapshot, Finding } from '../types';
import { invalidJson } from './invalidJson';
import { agentFrontmatter, skillFrontmatter } from './frontmatter';
import { localFilesIgnored } from './gitignore';
import { literalSecrets } from './secrets';
import { claudeMdSize, agentsMdShadowed } from './instructions';
import { missingHookScript } from './hooks';

export const rules: Rule[] = [
  invalidJson,
  agentFrontmatter,
  skillFrontmatter,
  localFilesIgnored,
  literalSecrets,
  claudeMdSize,
  agentsMdShadowed,
  missingHookScript,
];

const ORDER = { error: 0, warning: 1, info: 2 } as const;

export function runRules(snap: Snapshot): Finding[] {
  return rules
    .flatMap((rule) => rule(snap))
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || a.file.localeCompare(b.file) || a.line - b.line);
}
