import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/__fixtures__/**',
    ],
    coverage: {
      exclude: [
        '**/__fixtures__/**',
      ],
    },
  },
});
