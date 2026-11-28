import type { ProjectFs } from '../../src/inspector/types';

/** ProjectFs em memória: chaves são caminhos relativos; diretórios são inferidos. */
export function memFs(files: Record<string, string>, opts: { git?: boolean } = {}): ProjectFs {
  const all = new Map(Object.entries(files));
  if (opts.git) all.set('.git/HEAD', 'ref: refs/heads/main');
  return {
    async read(rel) {
      return all.get(rel);
    },
    async exists(rel) {
      return all.has(rel) || [...all.keys()].some((k) => k.startsWith(`${rel}/`));
    },
    async list(dir) {
      const prefix = `${dir}/`;
      const seen = new Map<string, boolean>();
      for (const k of all.keys()) {
        if (!k.startsWith(prefix)) continue;
        const [head, ...rest] = k.slice(prefix.length).split('/');
        if (head) seen.set(head, seen.get(head) || rest.length > 0);
      }
      return [...seen].map(([name, dir]) => ({ name, dir }));
    },
  };
}
