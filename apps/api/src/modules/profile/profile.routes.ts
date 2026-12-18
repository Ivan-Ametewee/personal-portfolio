import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import type { ProfileService } from './profile.service.js';

export function createProfileRouter(service: ProfileService): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(ok(await service.getPublicProfile()));
  });

  return router;
}
