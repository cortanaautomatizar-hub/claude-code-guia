import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/', 'out/', 'node_modules/', '.vscode-test/', 'test/fixtures/', 'templates/', 'site/'] },
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
    },
  },
  {
    files: ['media/**/*.js', 'test/integration/**/*.cjs'],
    languageOptions: { sourceType: 'script' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
);
