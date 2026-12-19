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

type RuntimeCaching = NonNullable<NonNullable<VitePWAOptions['workbox']>['runtimeCaching']>;

/** Public read endpoints whose responses may be kept for offline reading. Everything else, including
 * /admin, /contact-messages and /health, is not matched and always goes to the network. */
const PUBLIC_API_PATHS = '(?:profile|projects(?:/[^/?#]+)?|project-categories|technologies|experience|education|skills|skill-categories)';

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const trimSlash = (value: string) => value.trim().replace(/\/+$/, '');

/**
 * Runtime caching for data that comes from other origins.
 *
 * Freshness policy:
 * - Public API GET responses are network-first: the live response is always used when the API answers
 *   within 5 seconds. The cached copy is only served when the network fails or times out, is kept for
 *   at most 7 days and at most 60 responses, and only successful (200) responses are stored.
 * - Public media from Supabase Storage is stale-while-revalidate: shown from cache and refreshed in the
 *   background, at most 60 files for 30 days.
 * No route uses background sync, so failed requests such as contact submissions are never queued or
 * replayed. Workbox only caches GET requests.
 */
export function runtimeCaching(apiBaseUrl: string | undefined, supabaseUrl: string | undefined): RuntimeCaching {
  const routes: RuntimeCaching = [];
  if (apiBaseUrl?.trim()) {
    routes.push({
      urlPattern: new RegExp(`^${escape(trimSlash(apiBaseUrl))}/${PUBLIC_API_PATHS}/?(?:\\?.*)?$`),
      handler: 'NetworkFirst',
      method: 'GET',
      options: {
        cacheName: 'public-api',
        networkTimeoutSeconds: 5,
        expiration: { maxEntries: 60, maxAgeSeconds: 7 * 24 * 60 * 60 },
        cacheableResponse: { statuses: [200] },
      },
    });
  }
  if (supabaseUrl?.trim()) {
    routes.push({
      urlPattern: new RegExp(`^${escape(trimSlash(supabaseUrl))}/storage/v1/object/public/`),
      handler: 'StaleWhileRevalidate',
      method: 'GET',
      options: {
        cacheName: 'public-media',
        expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },
        // Images load without CORS, so their responses are opaque (status 0).
        cacheableResponse: { statuses: [0, 200] },
      },
    });
  }
  return routes;
}
