import type { OpenApiPaths } from '../openapi.js';
import { adminPaths } from './admin.js';
import { healthPaths } from './health.js';
import { publicPaths } from './public.js';

/** All documented v1 paths. Keep in step with src/routes/v1.ts (enforced by tests). */
export const apiPaths: OpenApiPaths = {
  ...healthPaths,
  ...publicPaths,
  ...adminPaths,
};
