// Ponte entre o inspetor puro (scanner + regras) e o VS Code: FS, diagnósticos, watcher e quick fix.
import * as os from 'node:os';
import * as vscode from 'vscode';
import { globalIgnoreCandidates } from './gitconfig';
import { runRules } from './rules';
import { takeSnapshot } from './scanner';
import type { Finding, ProjectFs, Snapshot } from './types';

const t = vscode.l10n.t;
const SOURCE = 'Guia Claude Code';

export interface FolderReport {
  folder: vscode.WorkspaceFolder;
  snapshot: Snapshot;
  findings: Finding[];
}

export function workspaceFs(root: vscode.Uri): ProjectFs {
  const uri = (rel: string) => vscode.Uri.joinPath(root, ...rel.split('/'));
  return {
    async read(rel) {
      try {
        return new TextDecoder().decode(await vscode.workspace.fs.readFile(uri(rel)));
      } catch {
        return undefined;
      }
    },
    async exists(rel) {
      try {
        await vscode.workspace.fs.stat(uri(rel));
        return true;
      } catch {
        return false;
      }
    },
    async list(rel) {
      try {
        const entries = await vscode.workspace.fs.readDirectory(uri(rel));
        return entries.map(([name, type]) => ({ name, dir: (type & vscode.FileType.Directory) !== 0 }));
      } catch {
        return [];
      }
    },
    globalGitIgnore: readGlobalGitIgnore,
  };
}

async function readText(uri: vscode.Uri): Promise<string | undefined> {
  try {
    return new TextDecoder().decode(await vscode.workspace.fs.readFile(uri));
  } catch {
    return undefined;
  }
}

let globalIgnoreCache: Promise<string | undefined> | undefined;

/** Lido uma vez por sessão: o excludes global quase nunca muda. */
function readGlobalGitIgnore(): Promise<string | undefined> {
  globalIgnoreCache ??= (async () => {
    const home = os.homedir();
    const gitconfig = await readText(vscode.Uri.file(`${home}/.gitconfig`));
    const [path] = globalIgnoreCandidates(home, gitconfig, process.env.XDG_CONFIG_HOME);
    return path ? readText(vscode.Uri.file(path)) : undefined;
  })();
  return globalIgnoreCache;
}

export class InspectorService implements vscode.Disposable {
  private readonly diagnostics = vscode.languages.createDiagnosticCollection('ccGuia');
  private readonly emitter = new vscode.EventEmitter<FolderReport[]>();
  readonly onDidUpdate = this.emitter.event;
  private reports: FolderReport[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly disposables: vscode.Disposable[] = [this.diagnostics, this.emitter];

  constructor() {
    const watcher = vscode.workspace.createFileSystemWatcher(
      '**/{CLAUDE.md,CLAUDE.local.md,AGENTS.md,.mcp.json,.gitignore,.claude/**}',
    );
    const schedule = () => this.schedule();
    watcher.onDidChange(schedule);
    watcher.onDidCreate(schedule);
    watcher.onDidDelete(schedule);
    this.disposables.push(
      watcher,
      vscode.workspace.onDidChangeWorkspaceFolders(schedule),
      vscode.languages.registerCodeActionsProvider({ scheme: 'file' }, new OpenTopicActions(), {
        providedCodeActionKinds: [vscode.CodeActionKind.QuickFix],
      }),
    );
  }

  get current(): FolderReport[] {
    return this.reports;
  }

  /** Agrupa rajadas de eventos (ex.: git checkout) numa só varredura. */
  schedule(delay = 300): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.scan(), delay);
  }

  async scan(): Promise<FolderReport[]> {
    const folders = vscode.workspace.workspaceFolders ?? [];
    this.reports = await Promise.all(
      folders.map(async (folder) => {
        const snapshot = await takeSnapshot(workspaceFs(folder.uri));
        return { folder, snapshot, findings: runRules(snapshot) };
      }),
    );
    this.publish();
    this.emitter.fire(this.reports);
    return this.reports;
  }

  private publish(): void {
    this.diagnostics.clear();
    TOPIC_OF.clear();
    const byFile = new Map<string, { uri: vscode.Uri; list: vscode.Diagnostic[] }>();
    for (const { folder, findings } of this.reports) {
      for (const f of findings) {
        const uri = vscode.Uri.joinPath(folder.uri, ...f.file.split('/'));
        const entry = byFile.get(uri.toString()) ?? { uri, list: [] };
        const diag = new vscode.Diagnostic(new vscode.Range(f.line, 0, f.line, Number.MAX_SAFE_INTEGER), f.message, SEVERITY[f.severity]);
        diag.source = SOURCE;
        diag.code = f.ruleId;
        if (f.topic) TOPIC_OF.set(topicKey(diag), f.topic);
        entry.list.push(diag);
        byFile.set(uri.toString(), entry);
      }
    }
    for (const { uri, list } of byFile.values()) this.diagnostics.set(uri, list);
  }

  dispose(): void {
    if (this.timer) clearTimeout(this.timer);
    this.disposables.forEach((d) => d.dispose());
  }
}

const SEVERITY = {
  error: vscode.DiagnosticSeverity.Error,
  warning: vscode.DiagnosticSeverity.Warning,
  info: vscode.DiagnosticSeverity.Information,
} as const;

/**
 * Liga cada diagnóstico ao tópico do guia, para o quick fix "Ver no guia".
 * A chave é por conteúdo, não por instância: o VS Code entrega cópias dos diagnósticos ao CodeActionProvider.
 */
const TOPIC_OF = new Map<string, string>();
const topicKey = (d: vscode.Diagnostic) => `${String(d.code)}|${d.range.start.line}|${d.message}`;

class OpenTopicActions implements vscode.CodeActionProvider {
  provideCodeActions(_doc: vscode.TextDocument, _range: vscode.Range, ctx: vscode.CodeActionContext): vscode.CodeAction[] {
    return ctx.diagnostics
      .filter((d) => d.source === SOURCE && TOPIC_OF.has(topicKey(d)))
      .map((d) => {
        const action = new vscode.CodeAction(t('Ver no Guia Claude Code'), vscode.CodeActionKind.QuickFix);
        action.diagnostics = [d];
        action.command = { command: 'ccGuia.openTopic', title: action.title, arguments: [TOPIC_OF.get(topicKey(d))] };
        return action;
      });
  }
}
