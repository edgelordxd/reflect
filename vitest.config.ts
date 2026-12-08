import { defineConfig } from 'vitest/config';
import path from 'node:path';
export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  // e2e/ holds Playwright tests (npm run e2e), not unit tests.
  test: { include: ['src/**/*.test.ts'] },
});
