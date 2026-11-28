import { readTopLevelKeys, splitFrontmatter } from '../../util/frontmatter';
import type { Finding, Rule } from '../types';

/** Regras de quando o Claude Code ignora um subagente (doc oficial "Subagent files Claude Code skips"). */
export const agentFrontmatter: Rule = (snap) => {
  const out: Finding[] = [];
  for (const { file } of snap.agents) {
    const text = snap.files.get(file) ?? '';
    const base = { ruleId: 'agent-frontmatter', severity: 'error' as const, file, line: 0, topic: 'extensoes/subagentes' };
    const { raw } = splitFrontmatter(text);
    if (raw === undefined) {
      const hint = /^\s*\S/.test(text) && text.includes('\n---') ? ' (o `---` precisa ser a primeira linha)' : '';
      out.push({ ...base, message: `Subagente sem frontmatter${hint}: o Claude Code trata o arquivo como documentação e não o carrega.` });
      continue;
    }
    const keys = readTopLevelKeys(raw);
    const name = keys.get('name');
    if (!name) {
      out.push({ ...base, message: 'Subagente sem `name`: o Claude Code ignora o arquivo.' });
    } else if (name.startsWith('-') || name.includes(':') || name.length > 256) {
      out.push({ ...base, message: '`name` inválido: não pode começar com "-", conter ":" nem passar de 256 caracteres.' });
    }
    if (name && !keys.get('description')) {
      out.push({ ...base, message: 'Subagente sem `description`: o Claude Code ignora o arquivo e não sabe quando delegar para ele.' });
    }
  }
  return out;
};

export const skillFrontmatter: Rule = (snap) => {
  const out: Finding[] = [];
  for (const { file } of snap.skills) {
    const text = snap.files.get(file) ?? '';
    const base = { ruleId: 'skill-frontmatter', file, line: 0, topic: 'extensoes/skills' };
    const { raw } = splitFrontmatter(text);
    if (raw === undefined && /^\s+---\n|^[^\n]+\n---\n/.test(text)) {
      out.push({ ...base, severity: 'warning', message: 'O `---` do frontmatter não está na primeira linha: o Claude Code lê o arquivo inteiro como conteúdo e ignora os campos.' });
      continue;
    }
    if (raw === undefined || !readTopLevelKeys(raw).get('description')) {
      out.push({ ...base, severity: 'warning', message: 'Skill sem `description`: o Claude usa a primeira linha do texto para decidir quando aplicá-la, o que costuma falhar. Descreva o que ela faz e quando usar.' });
    }
  }
  return out;
};
