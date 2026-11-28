import type { Finding, Rule } from '../types';

const LOCAL_FILES = ['.claude/settings.local.json', 'CLAUDE.local.md'];

/**
 * Checagem simples do .gitignore da raiz (sem rodar git, para funcionar em máquinas sem git no PATH).
 * Reconhece o caminho exato, o nome do arquivo, `*.local.*`, `*.local.json`/`*.local.md` e a pasta `.claude/` inteira.
 */
export function isIgnored(gitignore: string, file: string): boolean {
  const name = file.split('/').pop()!;
  const ext = name.slice(name.lastIndexOf('.'));
  const patterns = gitignore
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('!'))
    .map((l) => l.replace(/^\//, ''));
  const dir = file.includes('/') ? file.slice(0, file.indexOf('/') + 1) : undefined;
  return patterns.some((p) =>
    [file, name, '*.local.*', `*.local${ext}`, `**/${name}`, `**/${file}`].includes(p) ||
    (dir !== undefined && (p === dir || p === dir.slice(0, -1) || p === `${dir}*` || p === `${dir}**`)),
  );
}

export const localFilesIgnored: Rule = (snap) => {
  if (!snap.isGitRepo) return [];
  // O Claude Code adiciona **/.claude/settings.local.json ao excludes global ao criar o arquivo; por isso lemos os dois.
  const gitignore = `${snap.files.get('.gitignore') ?? ''}\n${snap.globalGitIgnore}`;
  const out: Finding[] = [];
  for (const file of LOCAL_FILES) {
    if (!snap.files.has(file) || isIgnored(gitignore, file)) continue;
    out.push({
      ruleId: 'local-no-gitignore',
      severity: 'warning',
      file,
      line: 0,
      message: `"${file}" é pessoal mas não aparece no .gitignore: pode acabar commitado. Adicione "${file}" ao .gitignore.`,
      topic: 'fundamentos/diretorio-claude',
    });
  }
  return out;
};
