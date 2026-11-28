import { describe, expect, it } from 'vitest';
import { runRules } from '../../src/inspector/rules';
import { isIgnored } from '../../src/inspector/rules/gitignore';
import { detectSecret } from '../../src/inspector/rules/secrets';
import { scriptPath, takeSnapshot } from '../../src/inspector/scanner';
import { memFs } from './memfs';

async function findings(files: Record<string, string>, git = false) {
  return runRules(await takeSnapshot(memFs(files, { git })));
}
const ids = (fs: Array<{ ruleId: string }>) => fs.map((f) => f.ruleId);

describe('projeto saudável', () => {
  it('não gera achados', async () => {
    const out = await findings(
      {
        'CLAUDE.md': '# Projeto\n@AGENTS.md\n',
        'AGENTS.md': '# Agents\n',
        '.gitignore': '.claude/settings.local.json\nCLAUDE.local.md\n',
        'CLAUDE.local.md': 'pessoal',
        '.claude/settings.json': JSON.stringify({ hooks: { PreToolUse: [{ matcher: 'Edit', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PROJECT_DIR}/.claude/hooks/a.mjs'] }] }] } }),
        '.claude/settings.local.json': '{}',
        '.claude/hooks/a.mjs': '',
        '.claude/skills/revisar/SKILL.md': '---\nname: revisar\ndescription: Revisa PRs\n---\ncorpo',
        '.claude/agents/revisor.md': '---\nname: revisor\ndescription: Revisa código\n---\nprompt',
        '.mcp.json': JSON.stringify({ mcpServers: { gh: { type: 'http', url: 'https://x', headers: { Authorization: 'Bearer ${GITHUB_TOKEN}' } } } }),
      },
      true,
    );
    expect(out).toEqual([]);
  });

  it('o snapshot lista skills, agents, comandos aninhados e servidores MCP', async () => {
    const snap = await takeSnapshot(
      memFs({
        '.claude/skills/a/SKILL.md': '---\nname: alfa\n---',
        '.claude/agents/b.md': '---\nname: beta\n---',
        '.claude/commands/c.md': 'x',
        '.claude/commands/git/d.md': 'x',
        '.mcp.json': '{"mcpServers":{"s1":{},"s2":{}}}',
      }),
    );
    expect(snap.skills.map((s) => s.name)).toEqual(['alfa']);
    expect(snap.agents.map((s) => s.name)).toEqual(['beta']);
    expect(snap.commands.map((s) => s.name).sort()).toEqual(['c', 'd']);
    expect(snap.mcpServers.map((s) => s.name)).toEqual(['s1', 's2']);
  });
});

describe('regras', () => {
  it('json-invalido aponta a linha do erro (comentário não é aceito)', async () => {
    const out = await findings({ '.claude/settings.json': '{\n  // comentário\n  "a": 1\n}' });
    expect(out[0]).toMatchObject({ ruleId: 'json-invalido', severity: 'error', line: 1 });
  });

  it('agent-frontmatter: sem name, sem description, name com ":" e --- fora da 1ª linha', async () => {
    const out = await findings({
      '.claude/agents/a.md': '---\ndescription: x\n---',
      '.claude/agents/b.md': '---\nname: b\n---',
      '.claude/agents/c.md': '---\nname: plug:c\ndescription: x\n---',
      '.claude/agents/d.md': '\n---\nname: d\ndescription: x\n---',
    });
    expect(out.filter((f) => f.ruleId === 'agent-frontmatter').map((f) => f.file)).toEqual([
      '.claude/agents/a.md',
      '.claude/agents/b.md',
      '.claude/agents/c.md',
      '.claude/agents/d.md',
    ]);
  });

  it('skill-frontmatter: sem description', async () => {
    expect(ids(await findings({ '.claude/skills/x/SKILL.md': '---\nname: x\n---\n' }))).toEqual(['skill-frontmatter']);
  });

  it('local-no-gitignore só em repositório git', async () => {
    const files = { '.claude/settings.local.json': '{}', '.gitignore': 'node_modules\n' };
    expect(ids(await findings(files, true))).toEqual(['local-no-gitignore']);
    expect(await findings(files, false)).toEqual([]);
  });

  it('segredo-literal: warning em arquivo compartilhado, info em local, sem vazar o valor', async () => {
    const token = 'ghp_' + 'A1b2C3d4'.repeat(5);
    const out = await findings({
      '.mcp.json': JSON.stringify({ mcpServers: { gh: { env: { GITHUB_TOKEN: token } } } }, null, 2),
      '.claude/settings.local.json': JSON.stringify({ env: { API_KEY: 'valor-literal-de-teste-123' } }),
    });
    expect(out.map((f) => [f.file, f.severity])).toEqual([
      ['.mcp.json', 'warning'],
      ['.claude/settings.local.json', 'info'],
    ]);
    expect(out[0]!.line).toBe(4);
    expect(out.map((f) => f.message).join()).not.toContain(token);
  });

  it('claude-md-grande acima de 200 linhas', async () => {
    expect(ids(await findings({ 'CLAUDE.md': 'x\n'.repeat(250) }))).toEqual(['claude-md-grande']);
  });

  it('agents-md-ignorado quando há CLAUDE.md sem import', async () => {
    expect(ids(await findings({ 'CLAUDE.md': '# x', 'AGENTS.md': '# y' }))).toEqual(['agents-md-ignorado']);
  });

  it('hook-script-ausente', async () => {
    const settings = { hooks: { Stop: [{ hooks: [{ type: 'command', command: '"$CLAUDE_PROJECT_DIR"/.claude/hooks/fim.sh' }] }] } };
    const out = await findings({ '.claude/settings.json': JSON.stringify(settings) });
    expect(out).toMatchObject([{ ruleId: 'hook-script-ausente', message: expect.stringContaining('.claude/hooks/fim.sh') }]);
  });
});

describe('helpers', () => {
  it.each([
    [['node', '${CLAUDE_PROJECT_DIR}/.claude/hooks/a.mjs'], '.claude/hooks/a.mjs'],
    [['"$CLAUDE_PROJECT_DIR"/scripts/b.sh --x'], 'scripts/b.sh'],
    [['./scripts/c.py'], 'scripts/c.py'],
    [['/usr/local/bin/d.sh'], undefined],
    [['${CLAUDE_PLUGIN_ROOT}/e.js'], undefined],
    [['npx prettier --write'], undefined],
  ])('scriptPath(%j) → %s', (parts, expected) => expect(scriptPath(parts)).toBe(expected));

  it('detectSecret ignora referências a variáveis', () => {
    expect(detectSecret('Bearer ${API_KEY}', ['headers', 'Authorization'])).toBeUndefined();
    expect(detectSecret('${TOKEN:-}', ['env', 'TOKEN'])).toBeUndefined();
    expect(detectSecret('curto', ['env', 'TOKEN'])).toBeUndefined();
    expect(detectSecret('AKIA' + 'ABCDEFGHIJKLMNOP', ['x'])).toBe('chave da AWS');
  });

  it.each([
    ['.claude/settings.local.json', '.claude/settings.local.json', true],
    ['settings.local.json', '.claude/settings.local.json', true],
    ['*.local.json', '.claude/settings.local.json', true],
    ['.claude/', '.claude/settings.local.json', true],
    ['/CLAUDE.local.md', 'CLAUDE.local.md', true],
    ['node_modules', 'CLAUDE.local.md', false],
  ])('isIgnored(%s, %s) = %s', (gi, file, expected) => expect(isIgnored(gi, file)).toBe(expected));
});

it('local-no-gitignore respeita o excludes global do git', async () => {
  const fs = memFs({ '.claude/settings.local.json': '{}' }, { git: true });
  fs.globalGitIgnore = async () => '**/.claude/settings.local.json\n';
  expect(runRules(await takeSnapshot(fs))).toEqual([]);
});
