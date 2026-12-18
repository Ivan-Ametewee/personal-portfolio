import { Router } from 'express';

/** The single place the API version prefix is defined. */
export const API_V1_PREFIX = '/api/v1';

/** Aggregates all v1 module routers. Modules declare paths relative to the prefix. */
export function createV1Router(): Router {
  const router = Router();
  return router;
}
