import * as vscode from 'vscode';
import type { Status, Topic } from '../content/types';
import type { TemplateDef } from '../scaffold/manifest';
import type { ProgressStore, TopicProgress } from '../study/progressStore';
import type { GuideStore } from './guideStore';
import { parseMessage } from './messages';
import { NIVEL_LABEL } from './topicsTree';

const t = vscode.l10n.t;

export interface ReaderDeps {
  extensionUri: vscode.Uri;
  store: GuideStore;
  progress: ProgressStore;
  templates: TemplateDef[];
  scaffold: (templateId: string) => Thenable<unknown>;
}

/** Um único painel de leitura, reaproveitado entre tópicos (como o preview de Markdown). */
export class ReaderPanel {
  private static current: ReaderPanel | undefined;
  private topicId = '';
  private readonly disposables: vscode.Disposable[] = [];

  static show(deps: ReaderDeps, topicId: string): void {
    if (!deps.store.topic(topicId)) {
      void vscode.window.showWarningMessage(t('Tópico não encontrado: {0}', topicId));
      return;
    }
    if (!ReaderPanel.current) ReaderPanel.current = new ReaderPanel(deps);
    ReaderPanel.current.open(topicId);
  }

  private constructor(
    private readonly deps: ReaderDeps,
    private readonly panel = vscode.window.createWebviewPanel('ccGuia.reader', t('Guia Claude Code'), vscode.ViewColumn.Active, {
      enableScripts: true,
      enableFindWidget: true,
      retainContextWhenHidden: false,
      localResourceRoots: [vscode.Uri.joinPath(deps.extensionUri, 'media')],
    }),
  ) {
    panel.iconPath = vscode.Uri.joinPath(deps.extensionUri, 'media', 'activity.svg');
    panel.onDidDispose(() => this.dispose(), null, this.disposables);
    panel.webview.onDidReceiveMessage((raw) => this.onMessage(raw), null, this.disposables);
    // Só re-renderiza se o progresso mudou por fora (ex.: "Zerar progresso"); mudanças da própria página já estão na tela.
    deps.progress.onDidChange((id) => id === undefined && this.render(), null, this.disposables);
  }

  private open(topicId: string): void {
    this.topicId = topicId;
    void this.deps.progress.markOpened(topicId);
    this.render();
    this.panel.reveal(undefined, false);
  }

  private render(): void {
    const topic = this.deps.store.topic(this.topicId);
    if (!topic) return;
    this.panel.title = topic.title;
    this.panel.webview.html = renderHtml(this.panel.webview, this.deps, topic, this.deps.progress.get(topic.id));
  }

  private async onMessage(raw: unknown): Promise<void> {
    const msg = parseMessage(raw);
    if (!msg) return;
    switch (msg.type) {
      case 'openTopic':
        return this.open(msg.id);
      case 'openExternal':
        await vscode.env.openExternal(vscode.Uri.parse(msg.url));
        return;
      case 'setCheck':
        return this.deps.progress.setCheck(msg.id, msg.index, msg.checked);
      case 'setStatus':
        return this.deps.progress.setStatus(msg.id, msg.status);
      case 'scaffold':
        await this.deps.scaffold(msg.templateId);
        return;
    }
  }

  private dispose(): void {
    ReaderPanel.current = undefined;
    this.disposables.forEach((d) => d.dispose());
  }
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function nonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

const STATUS_LABEL: Record<Status, string> = {
  'nao-iniciado': 'Não iniciado',
  estudando: 'Estudando',
  dominado: 'Dominado',
};

function renderHtml(webview: vscode.Webview, deps: ReaderDeps, topic: Topic, progress: TopicProgress): string {
  const n = nonce();
  const media = (f: string) => webview.asWebviewUri(vscode.Uri.joinPath(deps.extensionUri, 'media', f)).toString();
  const csp = [
    "default-src 'none'",
    `style-src ${webview.cspSource}`,
    `img-src ${webview.cspSource} https: data:`,
    `script-src 'nonce-${n}'`,
  ].join('; ');

  const checks = new Set(progress.checks);
  const statusButtons = (Object.keys(STATUS_LABEL) as Status[])
    .map(
      (s) =>
        `<button type="button" class="status-btn" data-status="${s}" aria-pressed="${progress.status === s}">${esc(t(STATUS_LABEL[s]))}</button>`,
    )
    .join('');

  const checklist = topic.checklist.length
    ? `<section class="block checklist" aria-labelledby="ck-h">
        <h2 id="ck-h">${esc(t('Depois deste tópico eu consigo…'))}</h2>
        <ul>${topic.checklist
          .map(
            (item, i) =>
              `<li><label><input type="checkbox" data-index="${i}" ${checks.has(i) ? 'checked' : ''}/> <span>${esc(item)}</span></label></li>`,
          )
          .join('')}</ul>
        <p class="hint" id="ck-progress" aria-live="polite"></p>
      </section>`
    : '';

  const flashcards = topic.flashcards.length
    ? `<section class="block" aria-labelledby="fc-h">
        <h2 id="fc-h">${esc(t('Teste-se'))}</h2>
        <div class="cards">${topic.flashcards
          .map(
            (c, i) =>
              `<div class="card"><button type="button" class="card-q" aria-expanded="false" aria-controls="fc-${i}">${esc(c.p)}</button>
               <div class="card-a" id="fc-${i}" hidden>${esc(c.r)}</div></div>`,
          )
          .join('')}</div>
      </section>`
    : '';

  const templates = topic.templates
    .map((id) => deps.templates.find((tp) => tp.id === id))
    .filter((tp): tp is TemplateDef => tp !== undefined);
  const templateBlock = templates.length
    ? `<section class="block" aria-labelledby="tp-h">
        <h2 id="tp-h">${esc(t('Criar no meu projeto'))}</h2>
        <div class="actions">${templates
          .map((tp) => `<button type="button" class="primary" data-template="${esc(tp.id)}" title="${esc(tp.description)}">${esc(tp.label)}</button>`)
          .join('')}</div>
      </section>`
    : '';

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${media('reader.css')}">
<title>${esc(topic.title)}</title>
</head>
<body data-topic="${esc(topic.id)}">
<main>
  <header>
    <p class="eyebrow">${esc(deps.store.sectionLabel(topic.secao))}</p>
    <h1>${esc(topic.title)}</h1>
    <p class="lede">${esc(topic.description)}</p>
    <p class="meta">
      <span class="badge nivel-${topic.nivel}">${esc(NIVEL_LABEL[topic.nivel])}</span>
      <span>${esc(t('{0} min de leitura', topic.minutos))}</span>
      <span>${esc(t('revisado em {0}', formatDate(topic.revisadoEm)))}</span>
    </p>
    <div class="status" role="group" aria-label="${esc(t('Status de estudo'))}">${statusButtons}</div>
  </header>
  <aside class="resumo" aria-label="${esc(t('Resumo'))}"><strong>${esc(t('Em 30 segundos'))}</strong><p>${esc(topic.resumo)}</p></aside>
  <article class="content">${topic.html}</article>
  ${checklist}
  ${flashcards}
  ${templateBlock}
  <footer><a href="${esc(topic.fonte)}" data-external="true">${esc(t('Documentação oficial'))} ↗</a>
  <span class="hint">${esc(t('Conteúdo comunitário, não oficial. Confira sempre a fonte.'))}</span></footer>
</main>
<script nonce="${n}" src="${media('reader.js')}"></script>
</body>
</html>`;
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
