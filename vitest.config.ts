import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const pkg = (name: string) => fileURLToPath(new URL(`./packages/${name}/src/index.ts`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@darkcodes/core': pkg('core'),
      '@darkcodes/ot': pkg('ot'),
      '@darkcodes/protocol': pkg('protocol'),
      '@darkcodes/editor': pkg('editor'),
    },
  },
  test: {
    include: ['packages/*/test/**/*.test.ts', 'apps/*/test/**/*.test.ts', 'test/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
    coverage: {
      provider: 'v8',
      include: ['packages/core/src/**', 'packages/ot/src/**'],
      thresholds: { lines: 90 },
    },
  },
});
