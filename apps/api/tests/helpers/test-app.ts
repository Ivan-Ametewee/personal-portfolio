import { type AppConfig, createApp } from '../../src/app.js';
import type { AppServices } from '../../src/services.js';

/** A service whose every method throws, for services a test does not exercise. */
const unavailable = new Proxy(
  {},
  {
    get: () => () => {
      throw new Error('Service not provided to test app');
    },
  },
) as never;

/** Builds the app with fake services; services not supplied throw when used. */
export function createTestApp(services: Partial<AppServices> = {}, config: Partial<AppConfig> = {}) {
  const all = new Proxy(services, { get: (target, key: string) => target[key as keyof AppServices] ?? unavailable });
  return createApp({ NODE_ENV: 'test', FRONTEND_URL: 'http://localhost:5173', ...config }, all as AppServices);
}
