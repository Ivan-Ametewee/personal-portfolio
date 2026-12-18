import { createApp } from '../../src/app.js';
import type { AppServices } from '../../src/services.js';

const notImplemented = () => {
  throw new Error('Service not provided to test app');
};

/** Builds the app with fake services; unspecified service methods throw. */
export function createTestApp(services: Partial<AppServices> = {}) {
  const defaults: AppServices = {
    profile: { getPublicProfile: notImplemented },
    projects: { listPublished: notImplemented, listFeatured: notImplemented, getPublishedBySlug: notImplemented },
  };
  return createApp({ NODE_ENV: 'test', FRONTEND_URL: 'http://localhost:5173' }, { ...defaults, ...services });
}
