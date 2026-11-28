// Roda dentro de um VS Code real (@vscode/test-cli), com test/fixtures/projeto-quebrado aberto.
const assert = require('node:assert');
const vscode = require('vscode');

const EXT_ID = 'cortana-automatizar.claude-code-guia';

async function waitFor(check, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const value = await check();
    if (value) return value;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('timeout esperando condição');
}

suite('Guia Claude Code', () => {
  suiteSetup(async () => {
    const ext = vscode.extensions.getExtension(EXT_ID);
    assert.ok(ext, 'extensão não encontrada');
    await ext.activate();
  });

  test('registra os comandos', async () => {
    const all = await vscode.commands.getCommands(true);
    for (const cmd of ['ccGuia.openTopic', 'ccGuia.search', 'ccGuia.scaffold', 'ccGuia.inspect', 'ccGuia.resetProgress']) {
      assert.ok(all.includes(cmd), `comando ausente: ${cmd}`);
    }
  });

  test('inspetor gera diagnósticos para o projeto quebrado', async () => {
    await vscode.commands.executeCommand('ccGuia.inspect');
    const codes = await waitFor(() => {
      const list = vscode.languages
        .getDiagnostics()
        .flatMap(([, diags]) => diags)
        .filter((d) => d.source === 'Guia Claude Code')
        .map((d) => String(d.code));
      return list.length >= 3 ? list : undefined;
    });
    assert.ok(codes.includes('json-invalido'), `esperava json-invalido em ${codes}`);
    assert.ok(codes.includes('agent-frontmatter'), `esperava agent-frontmatter em ${codes}`);
    assert.ok(codes.includes('skill-frontmatter'), `esperava skill-frontmatter em ${codes}`);
  });

  test('abre um tópico na webview', async () => {
    await vscode.commands.executeCommand('ccGuia.openTopic', 'automacao/hooks');
    const tab = await waitFor(() =>
      vscode.window.tabGroups.all.flatMap((g) => g.tabs).find((t) => t.label === 'Hooks'),
    );
    assert.ok(tab);
  });
});
