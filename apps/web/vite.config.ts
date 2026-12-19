import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { manifest, workbox } from './pwa.config';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // The service worker is built for production only; development serves files straight from Vite.
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'auto',
      manifest,
      workbox,
      // Icons are already matched by the precache glob patterns.
      includeManifestIcons: false,
      devOptions: { enabled: false },
    }),
  ],
  resolve: { tsconfigPaths: true },
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    env: {
      VITE_API_BASE_URL: 'http://api.test/api/v1',
      VITE_SUPABASE_URL: 'http://supabase.test',
      VITE_SUPABASE_ANON_KEY: 'sb_publishable_test',
      VITE_APP_URL: 'https://portfolio.test/',
    },
  },
});
