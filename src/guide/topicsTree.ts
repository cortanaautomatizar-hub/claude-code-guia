import * as vscode from 'vscode';
import type { Section, Status, Topic } from '../content/types';
import type { ProgressStore } from '../study/progressStore';
import type { GuideStore } from './guideStore';

const t = vscode.l10n.t;

type Node = { kind: 'section'; section: Section } | { kind: 'topic'; topic: Topic };

const STATUS_ICON: Record<Status, vscode.ThemeIcon> = {
  'nao-iniciado': new vscode.ThemeIcon('circle-large-outline'),
  estudando: new vscode.ThemeIcon('record', new vscode.ThemeColor('charts.yellow')),
  dominado: new vscode.ThemeIcon('pass-filled', new vscode.ThemeColor('charts.green')),
};

export const NIVEL_LABEL = { basico: 'básico', intermediario: 'intermediário', avancado: 'avançado' } as const;

export class TopicsTree implements vscode.TreeDataProvider<Node> {
  private readonly emitter = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.emitter.event;

  constructor(
    private readonly store: GuideStore,
    private readonly progress: ProgressStore,
  ) {
    progress.onDidChange(() => this.emitter.fire());
  }

  getChildren(node?: Node): Node[] {
    if (!node) return this.store.guide.sections.map((section) => ({ kind: 'section', section }));
    if (node.kind === 'section') return this.store.topicsOf(node.section.id).map((topic) => ({ kind: 'topic', topic }));
    return [];
  }

  getTreeItem(node: Node): vscode.TreeItem {
    if (node.kind === 'section') {
      const topics = this.store.topicsOf(node.section.id);
      const done = topics.filter((tp) => this.progress.get(tp.id).status === 'dominado').length;
      const item = new vscode.TreeItem(node.section.label, vscode.TreeItemCollapsibleState.Expanded);
      item.description = `${done}/${topics.length}`;
      item.tooltip = t('{0} de {1} tópicos dominados', done, topics.length);
      item.id = `s:${node.section.id}`;
      return item;
    }
    const { topic } = node;
    const status = this.progress.get(topic.id).status;
    const item = new vscode.TreeItem(topic.title, vscode.TreeItemCollapsibleState.None);
    item.id = `t:${topic.id}`;
    item.iconPath = STATUS_ICON[status];
    item.description = `${NIVEL_LABEL[topic.nivel]} · ${topic.minutos} min`;
    item.tooltip = new vscode.MarkdownString(`**${topic.title}**\n\n${topic.description}`);
    item.command = { command: 'ccGuia.openTopic', title: t('Abrir tópico'), arguments: [topic.id] };
    return item;
  }
}
