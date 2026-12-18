import { Router } from 'express';
import { collection } from '../../common/responses/api-response.js';
import type { ExperienceService } from './experience.service.js';

export function createExperienceRouter(service: ExperienceService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(collection(await service.listPublished()));
  });
  return router;
}
