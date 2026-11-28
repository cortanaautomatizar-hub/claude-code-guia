/** Lê `core.excludesFile` de um .gitconfig (formato INI do git). Retorna o valor bruto (pode ter `~`). */
export function excludesFileFrom(gitconfig: string): string | undefined {
  let inCore = false;
  for (const rawLine of gitconfig.split(/\r?\n/)) {
    const line = rawLine.replace(/[#;].*$/, '').trim();
    const section = /^\[\s*([^\]\s"]+)/.exec(line);
    if (section) {
      inCore = section[1]!.toLowerCase() === 'core';
      continue;
    }
    const kv = /^excludesfile\s*=\s*(.+)$/i.exec(line);
    if (inCore && kv) return kv[1]!.trim().replace(/^"(.*)"$/, '$1');
  }
  return undefined;
}

/** Caminhos candidatos ao excludes global, na ordem em que o git os considera. */
export function globalIgnoreCandidates(home: string, gitconfig: string | undefined, xdgConfigHome: string | undefined): string[] {
  const custom = gitconfig ? excludesFileFrom(gitconfig) : undefined;
  if (custom) return [custom.replace(/^~(?=\/|\\|$)/, home)];
  return [`${xdgConfigHome || `${home}/.config`}/git/ignore`];
}
