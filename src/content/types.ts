// Tipos do guia compilado (dist/content/guide.json).
// Compartilhados entre o build (scripts/) e a extensão: sem dependências de runtime aqui.

export type Nivel = 'basico' | 'intermediario' | 'avancado';
export type Status = 'nao-iniciado' | 'estudando' | 'dominado';

export interface Flashcard {
  p: string;
  r: string;
}

export interface Section {
  id: string;
  label: string;
}

export interface Topic {
  /** `<secao>/<slug>`, estável: é a chave do progresso salvo. */
  id: string;
  secao: string;
  title: string;
  description: string;
  ordem: number;
  nivel: Nivel;
  fonte: string;
  revisadoEm: string;
  resumo: string;
  checklist: string[];
  flashcards: Flashcard[];
  templates: string[];
  minutos: number;
  /** HTML já sanitizado (markdown-it com html desligado). */
  html: string;
  /** Texto puro para a busca. */
  text: string;
}

export interface Guide {
  lang: string;
  sections: Section[];
  topics: Topic[];
}
