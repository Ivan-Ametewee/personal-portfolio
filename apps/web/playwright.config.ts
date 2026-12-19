import { defineConfig } from '@playwright/test';
import { E2E_API_ORIGIN, E2E_SUPABASE_ORIGIN } from './e2e/support/origins';

const PORT = 5174;

/**
 * End-to-end journeys run the real app in a real browser. The API and Supabase Auth are replaced at the
 * network boundary by an in-memory fake backend (e2e/support/fake-backend.ts), so every run starts from the
 * same controlled data and never touches a live service.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  outputDir: 'test-results',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the installed Microsoft Edge; set PLAYWRIGHT_CHANNEL=chromium to use Playwright's own build.
    channel: process.env.PLAYWRIGHT_CHANNEL ?? 'msedge',
    // Requests must reach the fake backend, not a service worker cache.
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    // A separate build folder, so a running dev server and the normal dist/ output are left alone.
    command: `pnpm exec vite build --outDir dist-e2e --emptyOutDir && pnpm exec vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      VITE_API_BASE_URL: `${E2E_API_ORIGIN}/api/v1`,
      VITE_SUPABASE_URL: E2E_SUPABASE_ORIGIN,
      VITE_SUPABASE_ANON_KEY: 'e2e-anon-key',
      VITE_APP_URL: `http://localhost:${PORT}/`,
    },
  },
});
