import * as vscode from 'vscode';
import type { FolderReport, InspectorService } from './inspectorService';
import type { Finding, NamedFile } from './types';

const t = vscode.l10n.t;

type Node =
  | { kind: 'folder'; report: FolderReport }
  | { kind: 'group'; report: FolderReport; group: Group }
  | { kind: 'file'; report: FolderReport; label: string; file: string; line?: number; description?: string; icon: string }
  | { kind: 'finding'; report: FolderReport; finding: Finding };

interface Group {
  id: string;
  label: string;
  icon: string;
  items: (r: FolderReport) => NamedFile[];
  /** Template oferecido quando o grupo está vazio. */
  template?: string;
}

const INSTRUCTION_FILES = ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md'];

const GROUPS: Group[] = [
  {
    id: 'instrucoes',
    label: 'Instruções',
    icon: 'book',
    items: (r) => INSTRUCTION_FILES.filter((f) => r.snapshot.files.has(f)).map((f) => ({ name: f, file: f })),
    template: 'claude-md',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'settings-gear',
    items: (r) => ['.claude/settings.json', '.claude/settings.local.json'].filter((f) => r.snapshot.files.has(f)).map((f) => ({ name: f, file: f })),
    template: 'settings',
  },
  { id: 'skills', label: 'Skills', icon: 'sparkle', items: (r) => r.snapshot.skills, template: 'skill' },
  { id: 'agents', label: 'Subagentes', icon: 'hubot', items: (r) => r.snapshot.agents, template: 'agent' },
  { id: 'commands', label: 'Comandos', icon: 'terminal', items: (r) => r.snapshot.commands, template: 'command' },
  { id: 'mcp', label: 'Servidores MCP', icon: 'plug', items: (r) => r.snapshot.mcpServers, template: 'mcp' },
  {
    id: 'hooks',
    label: 'Hooks',
    icon: 'zap',
    items: (r) => r.snapshot.hooks.map((h) => ({ name: h.script ? `${h.event} → ${h.script}` : h.event, file: h.file })),
    template: 'hook-proteger-arquivos',
  },
];

const SEVERITY_ICON = {
  error: new vscode.ThemeIcon('error', new vscode.ThemeColor('problemsErrorIcon.foreground')),
  warning: new vscode.ThemeIcon('warning', new vscode.ThemeColor('problemsWarningIcon.foreground')),
  info: new vscode.ThemeIcon('info', new vscode.ThemeColor('problemsInfoIcon.foreground')),
};

export class ProjectTree implements vscode.TreeDataProvider<Node> {
  private readonly emitter = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.emitter.event;

  constructor(private readonly inspector: InspectorService) {
    inspector.onDidUpdate(() => this.emitter.fire());
  }

  getChildren(node?: Node): Node[] {
    const reports = this.inspector.current;
    if (!node) {
      if (reports.length === 1) return this.folderChildren(reports[0]!);
      return reports.map((report) => ({ kind: 'folder', report }));
    }
    if (node.kind === 'folder') return this.folderChildren(node.report);
    if (node.kind === 'group') {
      if (node.group.id === 'problemas') return node.report.findings.map((finding) => ({ kind: 'finding', report: node.report, finding }));
      return node.group.items(node.report).map((it) => ({
        kind: 'file',
        report: node.report,
        label: it.name,
        file: it.file,
        description: it.name === it.file ? undefined : it.file,
        icon: 'file',
      }));
    }
    return [];
  }

  private folderChildren(report: FolderReport): Node[] {
    const nodes: Node[] = [];
    if (report.findings.length > 0) {
      nodes.push({ kind: 'group', report, group: { id: 'problemas', label: 'Problemas', icon: 'warning', items: () => [] } });
    }
    return nodes.concat(GROUPS.map((group) => ({ kind: 'group', report, group })));
  }

  getTreeItem(node: Node): vscode.TreeItem {
    switch (node.kind) {
      case 'folder': {
        const item = new vscode.TreeItem(node.report.folder.name, vscode.TreeItemCollapsibleState.Expanded);
        item.iconPath = vscode.ThemeIcon.Folder;
        item.description = node.report.findings.length ? t('{0} problema(s)', node.report.findings.length) : undefined;
        return item;
      }
      case 'group': {
        const { group, report } = node;
        if (group.id === 'problemas') {
          const item = new vscode.TreeItem(t(group.label), vscode.TreeItemCollapsibleState.Expanded);
          item.iconPath = new vscode.ThemeIcon('warning', new vscode.ThemeColor('problemsWarningIcon.foreground'));
          item.description = String(report.findings.length);
          return item;
        }
        const count = group.items(report).length;
        const item = new vscode.TreeItem(
          t(group.label),
          count ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None,
        );
        item.iconPath = new vscode.ThemeIcon(group.icon);
        item.description = count ? String(count) : t('nenhum: clique para criar');
        if (!count && group.template) {
          item.command = { command: 'ccGuia.scaffold', title: t('Criar'), arguments: [group.template] };
        }
        return item;
      }
      case 'file': {
        const item = new vscode.TreeItem(node.label);
        item.iconPath = new vscode.ThemeIcon(node.icon);
        item.description = node.description;
        item.resourceUri = vscode.Uri.joinPath(node.report.folder.uri, ...node.file.split('/'));
        item.command = { command: 'vscode.open', title: t('Abrir'), arguments: [item.resourceUri] };
        return item;
      }
      case 'finding': {
        const { finding, report } = node;
        const item = new vscode.TreeItem(finding.message);
        item.iconPath = SEVERITY_ICON[finding.severity];
        item.description = `${finding.file}:${finding.line + 1}`;
        item.tooltip = finding.message;
        const uri = vscode.Uri.joinPath(report.folder.uri, ...finding.file.split('/'));
        item.command = {
          command: 'vscode.open',
          title: t('Abrir'),
          arguments: [uri, { selection: new vscode.Range(finding.line, 0, finding.line, 0) }],
        };
        return item;
      }
    }
  }
}
