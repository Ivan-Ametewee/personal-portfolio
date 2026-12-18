import { Router } from 'express';
import { collection } from '../../common/responses/api-response.js';
import type { EducationService } from './education.service.js';

export function createEducationRouter(service: EducationService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(collection(await service.listPublished()));
  });
  return router;
}
