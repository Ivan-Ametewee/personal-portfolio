import { Router } from 'express';
import { createHealthRouter } from '../modules/health/health.routes.js';
import { createProfileRouter } from '../modules/profile/profile.routes.js';
import { createProjectsRouter } from '../modules/projects/projects.routes.js';
import type { AppServices } from '../services.js';

/** The single place the API version prefix is defined. */
export const API_V1_PREFIX = '/api/v1';

/** Aggregates all v1 module routers. Modules declare paths relative to the prefix. */
export function createV1Router(services: AppServices): Router {
  const router = Router();
  router.use('/health', createHealthRouter());
  router.use('/profile', createProfileRouter(services.profile));
  router.use('/projects', createProjectsRouter(services.projects));
  return router;
}
