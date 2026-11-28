import * as vscode from 'vscode';
import type { Status } from '../content/types';

export interface TopicProgress {
  status: Status;
  /** Índices marcados da checklist. */
  checks: number[];
}

type ProgressMap = Record<string, TopicProgress>;

const KEY = 'ccGuia.progress.v1';
const STATUSES: readonly Status[] = ['nao-iniciado', 'estudando', 'dominado'];

/**
 * Progresso de estudo no globalState (vale para todos os workspaces).
 * A chave é registrada em setKeysForSync, então acompanha o Settings Sync do usuário.
 */
export class ProgressStore implements vscode.Disposable {
  private readonly emitter = new vscode.EventEmitter<string | undefined>();
  /** Dispara com o id do tópico alterado, ou undefined quando tudo mudou. */
  readonly onDidChange = this.emitter.event;

  constructor(private readonly memento: vscode.Memento & { setKeysForSync(keys: readonly string[]): void }) {
    memento.setKeysForSync([KEY]);
  }

  private all(): ProgressMap {
    return this.memento.get<ProgressMap>(KEY, {});
  }

  get(id: string): TopicProgress {
    return this.all()[id] ?? { status: 'nao-iniciado', checks: [] };
  }

  private async put(id: string, value: TopicProgress): Promise<void> {
    await this.memento.update(KEY, { ...this.all(), [id]: value });
    this.emitter.fire(id);
  }

  async setStatus(id: string, status: Status): Promise<void> {
    if (!STATUSES.includes(status)) return;
    await this.put(id, { ...this.get(id), status });
  }

  /** Ao abrir um tópico pela primeira vez, ele passa a "estudando". */
  async markOpened(id: string): Promise<void> {
    if (this.get(id).status === 'nao-iniciado') await this.setStatus(id, 'estudando');
  }

  async setCheck(id: string, index: number, checked: boolean): Promise<void> {
    if (!Number.isInteger(index) || index < 0 || index > 100) return;
    const current = this.get(id);
    const checks = new Set(current.checks);
    if (checked) checks.add(index);
    else checks.delete(index);
    await this.put(id, { ...current, checks: [...checks].sort((a, b) => a - b) });
  }

  async reset(): Promise<void> {
    await this.memento.update(KEY, {});
    this.emitter.fire(undefined);
  }

  dispose(): void {
    this.emitter.dispose();
  }
}
