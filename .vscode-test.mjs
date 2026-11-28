import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
  files: 'test/integration/**/*.test.cjs',
  workspaceFolder: 'test/fixtures/projeto-quebrado',
  mocha: { timeout: 20000 },
});
