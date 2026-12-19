import type { ManifestOptions } from 'vite-plugin-pwa';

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
