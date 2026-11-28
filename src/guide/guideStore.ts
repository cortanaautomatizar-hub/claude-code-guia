import * as vscode from 'vscode';
import MiniSearch from 'minisearch';
import type { Guide, Topic } from '../content/types';

/** Carrega o guia compilado (dist/content/guide.json) uma vez e oferece busca e lookup. */
export class GuideStore {
  private constructor(
    readonly guide: Guide,
    private readonly byId: Map<string, Topic>,
    private readonly index: MiniSearch<Topic>,
  ) {}

  static async load(extensionUri: vscode.Uri): Promise<GuideStore> {
    const bytes = await vscode.workspace.fs.readFile(vscode.Uri.joinPath(extensionUri, 'dist', 'content', 'guide.json'));
    const guide = JSON.parse(new TextDecoder().decode(bytes)) as Guide;
    const index = new MiniSearch<Topic>({
      fields: ['title', 'description', 'text'],
      storeFields: ['id'],
      searchOptions: { boost: { title: 3, description: 2 }, prefix: true, fuzzy: 0.2 },
      // Busca sem acento: "configuracao" encontra "configuração".
      processTerm: (term) => term.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(),
    });
    index.addAll(guide.topics);
    return new GuideStore(guide, new Map(guide.topics.map((t) => [t.id, t])), index);
  }

  topic(id: string): Topic | undefined {
    return this.byId.get(id);
  }

  sectionLabel(id: string): string {
    return this.guide.sections.find((s) => s.id === id)?.label ?? id;
  }

  topicsOf(sectionId: string): Topic[] {
    return this.guide.topics.filter((t) => t.secao === sectionId);
  }

  search(query: string, limit = 20): Topic[] {
    if (!query.trim()) return this.guide.topics;
    return this.index
      .search(query)
      .slice(0, limit)
      .map((r) => this.byId.get(r.id as string))
      .filter((t): t is Topic => t !== undefined);
  }
}
