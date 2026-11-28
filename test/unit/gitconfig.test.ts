import { describe, expect, it } from 'vitest';
import { excludesFileFrom, globalIgnoreCandidates } from '../../src/inspector/gitconfig';

describe('gitconfig', () => {
  it('lê core.excludesFile e ignora outras seções', () => {
    const cfg = '[user]\n  excludesfile = errado\n[core]\n  editor = vim\n  excludesFile = "~/.gitignore_global" # comentário\n';
    expect(excludesFileFrom(cfg)).toBe('~/.gitignore_global');
  });
  it('sem excludesFile usa XDG ou ~/.config/git/ignore', () => {
    expect(globalIgnoreCandidates('/h', '[core]\n', undefined)).toEqual(['/h/.config/git/ignore']);
    expect(globalIgnoreCandidates('/h', undefined, '/x')).toEqual(['/x/git/ignore']);
    expect(globalIgnoreCandidates('/h', '[core]\nexcludesfile=~/g', undefined)).toEqual(['/h/g']);
  });
});
