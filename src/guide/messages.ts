// Protocolo webview → extensão. Toda mensagem é validada: a webview é tratada como não confiável.
import type { Status } from '../content/types';

export type WebviewMessage =
  | { type: 'openTopic'; id: string }
  | { type: 'openExternal'; url: string }
  | { type: 'setCheck'; id: string; index: number; checked: boolean }
  | { type: 'setStatus'; id: string; status: Status }
  | { type: 'scaffold'; templateId: string };

const STATUSES = new Set<string>(['nao-iniciado', 'estudando', 'dominado']);
const ID = /^[a-z0-9-]+(\/[a-z0-9-]+)?$/;

export function parseMessage(raw: unknown): WebviewMessage | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const m = raw as Record<string, unknown>;
  const id = typeof m.id === 'string' && ID.test(m.id) ? m.id : undefined;
  switch (m.type) {
    case 'openTopic':
      return id ? { type: 'openTopic', id } : undefined;
    case 'openExternal':
      return typeof m.url === 'string' && /^https:\/\//.test(m.url) ? { type: 'openExternal', url: m.url } : undefined;
    case 'setCheck':
      return id && Number.isInteger(m.index) && typeof m.checked === 'boolean'
        ? { type: 'setCheck', id, index: m.index as number, checked: m.checked }
        : undefined;
    case 'setStatus':
      return id && typeof m.status === 'string' && STATUSES.has(m.status)
        ? { type: 'setStatus', id, status: m.status as Status }
        : undefined;
    case 'scaffold':
      return typeof m.templateId === 'string' && ID.test(m.templateId)
        ? { type: 'scaffold', templateId: m.templateId }
        : undefined;
    default:
      return undefined;
  }
}
