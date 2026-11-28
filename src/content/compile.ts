// Compila um tópico Markdown em HTML seguro + metadados. Função pura: testada no vitest.
import MarkdownIt from 'markdown-it';
import { parse as parseYaml } from 'yaml';
import { splitFrontmatter } from '../util/frontmatter';
import { topicFrontmatter } from './schema';
import type { Topic } from './types';

const WORDS_PER_MINUTE = 200;

export class ContentError extends Error {
  constructor(
    public readonly file: string,
    message: string,
  ) {
    super(`${file}: ${message}`);
  }
}

function createRenderer(): MarkdownIt {
  // html: false → qualquer HTML cru no Markdown vira texto. É a base da segurança da webview.
  const md = new MarkdownIt({ html: false, linkify: true, typographer: false });
  // Sem links "fuzzy": senão CLAUDE.md, AGENTS.md e SKILL.md viram links (.md é o domínio da Moldávia).
  md.linkify.set({ fuzzyLink: false });

  const defaultLinkOpen =
    md.renderer.rules.link_open ?? ((tokens, idx, opts, _env, self) => self.renderToken(tokens, idx, opts));

  md.renderer.rules.link_open = (tokens, idx, opts, env: RenderEnv, self) => {
    const token = tokens[idx]!;
    const href = token.attrGet('href') ?? '';
    const internal = resolveInternalLink(href, env.secao);
    if (internal) {
      env.links.push(internal);
      token.attrSet('href', '#');
      token.attrSet('data-topic', internal);
    } else if (/^https?:\/\//.test(href)) {
      token.attrSet('data-external', 'true');
    }
    return defaultLinkOpen(tokens, idx, opts, env, self);
  };
  return md;
}

interface RenderEnv {
  secao: string;
  links: string[];
}

/**
 * Links entre tópicos são escritos como caminhos relativos para `.md` (funcionam no GitHub):
 * `[Hooks](../hooks/hooks.md)` ou `[Outro](outro.md)` → id `hooks/hooks`.
 */
export function resolveInternalLink(href: string, secao: string): string | undefined {
  const m = /^(?:\.\/)?(?:\.\.\/([a-z0-9-]+)\/)?([a-z0-9-]+)\.md(?:#.*)?$/.exec(href);
  if (!m) return undefined;
  return `${m[1] ?? secao}/${m[2]}`;
}

const renderer = createRenderer();

export interface CompiledTopic {
  topic: Topic;
  /** Ids de tópicos referenciados, para validar links quebrados. */
  links: string[];
}

export function compileTopic(file: string, secao: string, slug: string, source: string): CompiledTopic {
  const { raw, body } = splitFrontmatter(source);
  if (raw === undefined) throw new ContentError(file, 'frontmatter ausente');

  let data: unknown;
  try {
    data = parseYaml(raw);
  } catch (err) {
    throw new ContentError(file, `YAML inválido: ${(err as Error).message}`);
  }
  const parsed = topicFrontmatter.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.') || '(raiz)'}: ${i.message}`);
    throw new ContentError(file, `frontmatter inválido\n  ${issues.join('\n  ')}`);
  }
  const fm = parsed.data;

  const env: RenderEnv = { secao, links: [] };
  const html = renderer.render(body, env);
  const text = [fm.title, fm.description, fm.resumo, stripTags(html), ...fm.checklist]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text.split(' ').length;

  return {
    topic: {
      id: `${secao}/${slug}`,
      secao,
      ...fm,
      minutos: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
      html,
      text,
    },
    links: env.links,
  };
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

/** Dias entre `revisadoEm` e `hoje`. */
export function daysSince(isoDate: string, today: Date): number {
  const then = Date.parse(`${isoDate}T00:00:00Z`);
  return Math.floor((today.getTime() - then) / 86_400_000);
}
