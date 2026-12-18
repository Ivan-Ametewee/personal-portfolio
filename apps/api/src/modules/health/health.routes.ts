import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { getLiveness } from './health.controller.js';
import type { HealthService } from './health.service.js';

export function createHealthRouter(service: HealthService): Router {
  const router = Router();
  router.get('/', getLiveness);
  router.get('/ready', async (_req, res) => {
    res.status(200).json(ok(await service.checkReadiness()));
  });
  return router;
}
