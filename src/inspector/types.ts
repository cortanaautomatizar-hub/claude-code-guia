export type Severity = 'error' | 'warning' | 'info';

export interface Finding {
  ruleId: string;
  severity: Severity;
  /** Caminho relativo à raiz do workspace, com `/`. */
  file: string;
  /** 0-based. */
  line: number;
  message: string;
  /** Tópico do guia que explica como corrigir. */
  topic?: string;
}

/** Acesso mínimo ao sistema de arquivos: implementado com node:fs nos testes e vscode.workspace.fs na extensão. */
export interface ProjectFs {
  read(rel: string): Promise<string | undefined>;
  list(relDir: string): Promise<Array<{ name: string; dir: boolean }>>;
  exists(rel: string): Promise<boolean>;
  /** Conteúdo do excludes global do git (core.excludesFile ou ~/.config/git/ignore), se houver. */
  globalGitIgnore?(): Promise<string | undefined>;
}

export interface NamedFile {
  name: string;
  file: string;
}

export interface HookRef {
  event: string;
  file: string;
  line: number;
  /** Script referenciado pelo comando, relativo à raiz (se for detectável). */
  script?: string;
  scriptExists?: boolean;
}

/** Tudo que as regras precisam, já lido do disco. As regras são síncronas e puras. */
export interface Snapshot {
  files: Map<string, string>;
  isGitRepo: boolean;
  globalGitIgnore: string;
  skills: NamedFile[];
  agents: NamedFile[];
  commands: NamedFile[];
  mcpServers: NamedFile[];
  hooks: HookRef[];
}

export type Rule = (snap: Snapshot) => Finding[];
