// Lê do disco só os arquivos que o Claude Code usa e monta um Snapshot para as regras.
import { findNodeAtLocation } from 'jsonc-parser';
import { readTopLevelKeys, splitFrontmatter } from '../util/frontmatter';
import { childObject, entries, lineAt, parseStrictJson } from './json';
import type { HookRef, NamedFile, ProjectFs, Snapshot } from './types';

export const SINGLE_FILES = [
  'CLAUDE.md',
  'CLAUDE.local.md',
  '.claude/CLAUDE.md',
  'AGENTS.md',
  '.claude/settings.json',
  '.claude/settings.local.json',
  '.mcp.json',
  '.gitignore',
] as const;

export const SETTINGS_FILES = ['.claude/settings.json', '.claude/settings.local.json'] as const;

export async function takeSnapshot(fs: ProjectFs): Promise<Snapshot> {
  const files = new Map<string, string>();
  await Promise.all(
    SINGLE_FILES.map(async (rel) => {
      const text = await fs.read(rel);
      if (text !== undefined) files.set(rel, text);
    }),
  );

  const skills: NamedFile[] = [];
  for (const entry of await fs.list('.claude/skills')) {
    if (!entry.dir) continue;
    const rel = `.claude/skills/${entry.name}/SKILL.md`;
    const text = await fs.read(rel);
    if (text === undefined) continue;
    files.set(rel, text);
    skills.push({ name: frontmatterName(text) ?? entry.name, file: rel });
  }

  const agents = await readMarkdownDir(fs, files, '.claude/agents', false);
  const commands = await readMarkdownDir(fs, files, '.claude/commands', true);

  const mcpServers: NamedFile[] = [];
  const mcp = files.get('.mcp.json');
  if (mcp !== undefined) {
    const { root } = parseStrictJson(mcp);
    entries(childObject(root, 'mcpServers')).forEach(({ key }) => mcpServers.push({ name: key, file: '.mcp.json' }));
  }

  const hooks: HookRef[] = [];
  for (const rel of SETTINGS_FILES) {
    const text = files.get(rel);
    if (text !== undefined) hooks.push(...extractHooks(rel, text));
  }
  for (const h of hooks) {
    if (h.script) h.scriptExists = await fs.exists(h.script);
  }

  const isGitRepo = await fs.exists('.git');
  const globalGitIgnore = (isGitRepo && (await fs.globalGitIgnore?.())) || '';
  return { files, isGitRepo, globalGitIgnore, skills, agents, commands, mcpServers, hooks };
}

async function readMarkdownDir(fs: ProjectFs, files: Map<string, string>, dir: string, nested: boolean): Promise<NamedFile[]> {
  const out: NamedFile[] = [];
  for (const entry of await fs.list(dir)) {
    if (entry.dir && nested) {
      out.push(...(await readMarkdownDir(fs, files, `${dir}/${entry.name}`, false)));
      continue;
    }
    if (entry.dir || !entry.name.endsWith('.md')) continue;
    const rel = `${dir}/${entry.name}`;
    const text = await fs.read(rel);
    if (text === undefined) continue;
    files.set(rel, text);
    out.push({ name: frontmatterName(text) ?? entry.name.replace(/\.md$/, ''), file: rel });
  }
  return out;
}

function frontmatterName(text: string): string | undefined {
  const { raw } = splitFrontmatter(text);
  return raw === undefined ? undefined : readTopLevelKeys(raw).get('name') || undefined;
}

/** `hooks.<Evento>[].hooks[]` de um settings.json → referências com o script detectado. */
export function extractHooks(file: string, text: string): HookRef[] {
  const { root } = parseStrictJson(text);
  const out: HookRef[] = [];
  for (const { key: event, value: groups } of entries(childObject(root, 'hooks'))) {
    groups.children?.forEach((group) => {
      const handlers = findNodeAtLocation(group, ['hooks']);
      handlers?.children?.forEach((handler) => {
        const command = findNodeAtLocation(handler, ['command'])?.value;
        if (typeof command !== 'string') return;
        const args = (findNodeAtLocation(handler, ['args'])?.children ?? [])
          .map((n) => n.value)
          .filter((v): v is string => typeof v === 'string');
        out.push({ event, file, line: lineAt(text, handler.offset), script: scriptPath([command, ...args]) });
      });
    });
  }
  return out;
}

const SCRIPT_EXT = /\.(sh|bash|zsh|py|js|mjs|cjs|ts|ps1|rb)$/i;

/**
 * Acha o primeiro token que parece um script dentro do projeto.
 * Só considera caminhos relativos ou com ${CLAUDE_PROJECT_DIR}; absolutos e de plugin são ignorados
 * (não dá para verificar de forma confiável a partir do workspace).
 */
export function scriptPath(parts: string[]): string | undefined {
  // Trechos com e sem aspas colados formam um token só, como no shell: "$DIR"/a.sh → $DIR/a.sh
  const tokens = parts.flatMap((p) => p.match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) ?? []);
  for (const raw of tokens) {
    const token = raw.replace(/["']/g, '');
    if (!SCRIPT_EXT.test(token)) continue;
    const m = /^\$\{?CLAUDE_PROJECT_DIR\}?\/(.+)$/.exec(token);
    if (m?.[1]) return normalize(m[1]);
    if (token.startsWith('/') || token.startsWith('~') || token.includes('$')) return undefined;
    return normalize(token);
  }
  return undefined;
}

function normalize(p: string): string {
  return p.replace(/\\/g, '/').replace(/^\.\//, '');
}
