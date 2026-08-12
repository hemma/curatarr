import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // Mirror the tsconfig `@/*` → project-root path alias so tests resolve it.
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['e2e/**', 'node_modules/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      // Gate the testable logic layer (lib/**), the web parallel to gating Go's
      // internal/**. Routes/components under app/** are covered by Playwright
      // e2e, not unit coverage (same rationale as excluding Go's thin cmd/**).
      include: ['lib/**'],
      exclude: ['**/*.test.*', '**/*.d.ts'],
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
    },
  },
});
