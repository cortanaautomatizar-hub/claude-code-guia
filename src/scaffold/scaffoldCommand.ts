import * as os from 'node:os';
import * as vscode from 'vscode';
import { render, scopesOf, validatePlaceholder, type Scope, type TemplateDef } from './manifest';

const t = vscode.l10n.t;

export interface ScaffoldDeps {
  extensionUri: vscode.Uri;
  templates: TemplateDef[];
  openTopic: (id: string) => void;
}

/**
 * Cria arquivos a partir de um template. Regra de ouro: nunca sobrescrever.
 * Se o destino existe, oferece um diff (atual × modelo) para a pessoa copiar o que quiser.
 */
export async function runScaffold(deps: ScaffoldDeps, templateId?: string): Promise<void> {
  const template = templateId ? deps.templates.find((tp) => tp.id === templateId) : await pickTemplate(deps.templates);
  if (!template) return;

  const target = await pickTarget(template);
  if (!target) return;

  const values: Record<string, string> = {};
  for (const p of template.placeholders) {
    const value = await vscode.window.showInputBox({
      title: template.label,
      prompt: p.prompt,
      value: p.default,
      ignoreFocusOut: true,
      validateInput: (v) => validatePlaceholder(p, v),
    });
    if (value === undefined) return;
    values[p.key] = value.trim();
  }

  const created: vscode.Uri[] = [];
  for (const file of template.files) {
    const dest = file.dest[target.scope];
    if (!dest) continue;
    const uri = vscode.Uri.joinPath(target.base, ...render(dest, values).split('/'));
    const source = await vscode.workspace.fs.readFile(vscode.Uri.joinPath(deps.extensionUri, 'templates', ...file.src.split('/')));
    const content = render(new TextDecoder().decode(source), values);

    if (await exists(uri)) {
      await offerDiff(uri, content);
      continue;
    }
    await vscode.workspace.fs.createDirectory(vscode.Uri.joinPath(uri, '..'));
    await vscode.workspace.fs.writeFile(uri, new TextEncoder().encode(content));
    created.push(uri);
  }

  if (created.length === 0) return;
  await vscode.window.showTextDocument(created[0]!);
  const learn = t('Entender este arquivo');
  const names = created.map((u) => vscode.workspace.asRelativePath(u)).join(', ');
  const choice = await vscode.window.showInformationMessage(t('Criado: {0}', names), ...(template.topic ? [learn] : []));
  if (choice === learn && template.topic) deps.openTopic(template.topic);
}

async function pickTemplate(templates: TemplateDef[]): Promise<TemplateDef | undefined> {
  const picked = await vscode.window.showQuickPick(
    templates.map((tp) => ({ label: tp.label, detail: tp.description, template: tp })),
    { title: t('Criar arquivo do Claude Code'), placeHolder: t('O que você quer criar?'), matchOnDetail: true },
  );
  return picked?.template;
}

async function pickTarget(template: TemplateDef): Promise<{ scope: Scope; base: vscode.Uri } | undefined> {
  const folders = vscode.workspace.workspaceFolders ?? [];
  const options: Array<vscode.QuickPickItem & { scope: Scope; base: vscode.Uri }> = [];
  for (const scope of scopesOf(template)) {
    if (scope === 'project') {
      for (const f of folders) {
        options.push({ label: `$(folder) ${f.name}`, description: t('projeto (vai para o git, vale para o time)'), scope, base: f.uri });
      }
    } else {
      options.push({ label: `$(account) ~/.claude`, description: t('usuário (só você, em todos os projetos)'), scope, base: vscode.Uri.file(os.homedir()) });
    }
  }
  if (options.length === 0) {
    void vscode.window.showWarningMessage(t('Abra uma pasta para criar "{0}" no projeto.', template.label));
    return undefined;
  }
  if (options.length === 1) return options[0];
  return vscode.window.showQuickPick(options, { title: template.label, placeHolder: t('Onde criar?') });
}

async function exists(uri: vscode.Uri): Promise<boolean> {
  try {
    await vscode.workspace.fs.stat(uri);
    return true;
  } catch {
    return false;
  }
}

async function offerDiff(existing: vscode.Uri, content: string): Promise<void> {
  const compare = t('Comparar com o modelo');
  const rel = vscode.workspace.asRelativePath(existing);
  const choice = await vscode.window.showWarningMessage(
    t('{0} já existe e não será sobrescrito.', rel),
    { modal: false },
    compare,
  );
  if (choice !== compare) return;
  const lang = existing.path.endsWith('.json') ? 'json' : existing.path.endsWith('.md') ? 'markdown' : undefined;
  const model = await vscode.workspace.openTextDocument({ content, language: lang });
  await vscode.commands.executeCommand('vscode.diff', existing, model.uri, t('{0} ↔ modelo', rel));
}
