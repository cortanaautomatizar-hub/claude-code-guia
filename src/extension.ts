import * as vscode from 'vscode';
import { GuideStore } from './guide/guideStore';
import { ReaderPanel, type ReaderDeps } from './guide/readerPanel';
import { TopicsTree } from './guide/topicsTree';
import { InspectorService } from './inspector/inspectorService';
import { ProjectTree } from './inspector/projectTree';
import { loadManifest } from './scaffold/manifest';
import { runScaffold } from './scaffold/scaffoldCommand';
import { ProgressStore } from './study/progressStore';
import { NIVEL_LABEL } from './guide/topicsTree';

const t = vscode.l10n.t;

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  const { extensionUri } = context;
  const [store, templates] = await Promise.all([GuideStore.load(extensionUri), readTemplates(extensionUri)]);
  const progress = new ProgressStore(context.globalState);
  const inspector = new InspectorService();

  const openTopic = (id: string) => ReaderPanel.show(readerDeps, id);
  const scaffold = (templateId?: string) => runScaffold({ extensionUri, templates, openTopic }, templateId);
  const readerDeps: ReaderDeps = { extensionUri, store, progress, templates, scaffold };

  context.subscriptions.push(
    progress,
    inspector,
    vscode.window.createTreeView('ccGuia.topics', { treeDataProvider: new TopicsTree(store, progress), showCollapseAll: true }),
    vscode.window.createTreeView('ccGuia.project', { treeDataProvider: new ProjectTree(inspector) }),

    vscode.commands.registerCommand('ccGuia.openTopic', (id?: string) => (id ? openTopic(id) : searchGuide(store, openTopic))),
    vscode.commands.registerCommand('ccGuia.search', () => searchGuide(store, openTopic)),
    vscode.commands.registerCommand('ccGuia.scaffold', (templateId?: string) => scaffold(typeof templateId === 'string' ? templateId : undefined)),
    vscode.commands.registerCommand('ccGuia.inspect', async () => {
      const reports = await inspector.scan();
      const total = reports.reduce((n, r) => n + r.findings.length, 0);
      void vscode.window.setStatusBarMessage(
        total ? t('Guia Claude Code: {0} problema(s) encontrado(s)', total) : t('Guia Claude Code: nenhum problema encontrado'),
        4000,
      );
    }),
    vscode.commands.registerCommand('ccGuia.resetProgress', async () => {
      const yes = t('Zerar');
      const answer = await vscode.window.showWarningMessage(
        t('Apagar todo o progresso de estudo (status e checklists)?'),
        { modal: true },
        yes,
      );
      if (answer === yes) await progress.reset();
    }),
  );

  void inspector.scan();
}

export function deactivate(): void {}

async function readTemplates(extensionUri: vscode.Uri) {
  const bytes = await vscode.workspace.fs.readFile(vscode.Uri.joinPath(extensionUri, 'templates', 'manifest.json'));
  return loadManifest(JSON.parse(new TextDecoder().decode(bytes)));
}

/** Busca de texto completo nos tópicos (MiniSearch), com os resultados num QuickPick. */
function searchGuide(store: GuideStore, openTopic: (id: string) => void): void {
  const qp = vscode.window.createQuickPick<vscode.QuickPickItem & { id: string }>();
  qp.title = t('Buscar no Guia Claude Code');
  qp.placeholder = t('ex.: hooks, permissões, MCP, CLAUDE.md…');
  qp.matchOnDescription = true;
  const update = () => {
    qp.items = store.search(qp.value).map((tp) => ({
      id: tp.id,
      label: tp.title,
      description: `${store.sectionLabel(tp.secao)} · ${NIVEL_LABEL[tp.nivel]}`,
      detail: tp.description,
      alwaysShow: true,
    }));
  };
  qp.onDidChangeValue(update);
  qp.onDidAccept(() => {
    const item = qp.selectedItems[0];
    if (item) openTopic(item.id);
    qp.hide();
  });
  qp.onDidHide(() => qp.dispose());
  update();
  qp.show();
}
