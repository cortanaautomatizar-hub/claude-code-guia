import { findNodeAtLocation, parseTree, printParseErrorCode, type Node, type ParseError } from 'jsonc-parser';

export interface ParsedJson {
  root: Node | undefined;
  errors: Array<{ offset: number; message: string }>;
}

/** Os arquivos do Claude Code são JSON estrito: comentários e vírgulas finais são erro. */
export function parseStrictJson(text: string): ParsedJson {
  const errors: ParseError[] = [];
  const root = parseTree(text, errors, { disallowComments: true, allowTrailingComma: false });
  return {
    root,
    errors: errors.map((e) => ({ offset: e.offset, message: printParseErrorCode(e.error) })),
  };
}

export function lineAt(text: string, offset: number): number {
  let line = 0;
  for (let i = 0; i < offset && i < text.length; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

export function lineOfPath(text: string, root: Node | undefined, path: Array<string | number>): number {
  if (!root) return 0;
  const node = findNodeAtLocation(root, path);
  return node ? lineAt(text, (node.parent ?? node).offset) : 0;
}

export function childObject(node: Node | undefined, key: string): Node | undefined {
  const found = node && findNodeAtLocation(node, [key]);
  return found?.type === 'object' ? found : undefined;
}

/** Pares chave/valor de um objeto JSON. */
export function entries(node: Node | undefined): Array<{ key: string; value: Node }> {
  if (node?.type !== 'object' || !node.children) return [];
  return node.children.flatMap((prop) => {
    const [k, v] = prop.children ?? [];
    return k && v && typeof k.value === 'string' ? [{ key: k.value, value: v }] : [];
  });
}

/** Percorre todas as strings do documento com o caminho de chaves até elas. */
export function walkStrings(node: Node | undefined, visit: (value: string, path: string[], node: Node) => void, path: string[] = []): void {
  if (!node) return;
  if (node.type === 'string' && typeof node.value === 'string') visit(node.value, path, node);
  else if (node.type === 'object') entries(node).forEach(({ key, value }) => walkStrings(value, visit, [...path, key]));
  else if (node.type === 'array') node.children?.forEach((c, i) => walkStrings(c, visit, [...path, String(i)]));
}
