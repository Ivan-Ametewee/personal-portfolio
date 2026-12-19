import type { ManifestOptions, VitePWAOptions } from 'vite-plugin-pwa';

/** Installed-app details. Colours match the light theme's primary and background. */
export const manifest: Partial<ManifestOptions> = {
  id: '/',
  name: 'Ivan Seyram Ametewee',
  short_name: 'Ametewee',
  description: 'Projects, experience and contact details for Ivan Seyram Ametewee.',
  lang: 'en',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  theme_color: '#00666c',
  background_color: '#fbfcfd',
  icons: [
    { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

/**
 * Application shell: every built script, style, font and icon is precached under a revision hash, so a
 * new build replaces exactly the files that changed and outdated precaches are deleted on activation.
 * Navigations fall back to the cached index.html so client-side routes open without the network.
 */
export const workbox: VitePWAOptions['workbox'] = {
  // The plugin adds manifest.webmanifest itself.
  globPatterns: ['**/*.{js,css,html,woff2,png,svg,ico}'],
  navigateFallback: '/index.html',
  navigateFallbackDenylist: [/^\/api\//],
  cleanupOutdatedCaches: true,
};
