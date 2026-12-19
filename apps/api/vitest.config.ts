import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Runs before every test file: removes real connection settings so no test can reach a live service.
    setupFiles: ['tests/setup.ts'],
  },
});
