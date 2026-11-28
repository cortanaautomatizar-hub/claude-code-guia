// Manifesto de templates (templates/manifest.json) e render de placeholders.
// Puro e sem vscode: usado pela extensão, pelo build de conteúdo e pelos testes.

export type Scope = 'project' | 'user';

export interface Placeholder {
  key: string;
  prompt: string;
  default?: string;
  /** Regex (string) que o valor precisa casar. */
  pattern?: string;
  patternMessage?: string;
}

export interface TemplateFile {
  src: string;
  /** Destino relativo à raiz do escopo (workspace ou home). Ausente = escopo não suportado. */
  dest: Partial<Record<Scope, string>>;
}

export interface TemplateDef {
  id: string;
  label: string;
  description: string;
  /** Tópico do guia que explica o arquivo. */
  topic?: string;
  placeholders: Placeholder[];
  files: TemplateFile[];
}

const ID = /^[a-z0-9-]+$/;

/** Valida a estrutura do manifesto; lança erro com o caminho do campo inválido. */
export function loadManifest(data: unknown): TemplateDef[] {
  if (!Array.isArray(data)) throw new Error('manifest: esperado um array');
  const seen = new Set<string>();
  return data.map((raw, i) => {
    const t = raw as TemplateDef;
    const at = `manifest[${i}]`;
    if (typeof t?.id !== 'string' || !ID.test(t.id)) throw new Error(`${at}.id inválido`);
    if (seen.has(t.id)) throw new Error(`${at}.id duplicado: ${t.id}`);
    seen.add(t.id);
    if (typeof t.label !== 'string' || typeof t.description !== 'string') {
      throw new Error(`${at}: label/description obrigatórios`);
    }
    if (!Array.isArray(t.files) || t.files.length === 0) throw new Error(`${at}.files vazio`);
    for (const f of t.files) {
      if (typeof f.src !== 'string' || !f.dest || (!f.dest.project && !f.dest.user)) {
        throw new Error(`${at}.files: src e ao menos um dest são obrigatórios`);
      }
      for (const d of Object.values(f.dest)) {
        if (d && (d.startsWith('/') || d.split('/').includes('..'))) {
          throw new Error(`${at}.files: dest precisa ser relativo e sem ".." (${d})`);
        }
      }
    }
    return { ...t, placeholders: t.placeholders ?? [] };
  });
}

export function scopesOf(t: TemplateDef): Scope[] {
  return (['project', 'user'] as const).filter((s) => t.files.every((f) => f.dest[s]));
}

export function validatePlaceholder(p: Placeholder, value: string): string | undefined {
  if (value.trim() === '') return 'Campo obrigatório';
  if (p.pattern && !new RegExp(p.pattern).test(value)) return p.patternMessage ?? `Formato inválido (${p.pattern})`;
  return undefined;
}

/**
 * Troca `{{chave}}` pelo valor. Usa chaves duplas de propósito: `${VAR}` é sintaxe do próprio
 * Claude Code (hooks, .mcp.json) e precisa chegar intacta no arquivo gerado.
 */
export function render(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{\s*([a-zA-Z][\w-]*)\s*\}\}/g, (match, key: string) => values[key] ?? match);
}
