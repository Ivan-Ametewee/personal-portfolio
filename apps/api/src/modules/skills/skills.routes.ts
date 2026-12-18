import { Router } from 'express';
import { collection } from '../../common/responses/api-response.js';
import type { SkillService } from './skills.service.js';

export function createSkillsRouter(service: SkillService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(collection(await service.listSkills()));
  });
  return router;
}

export function createSkillCategoriesRouter(service: SkillService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(collection(await service.listCategories()));
  });
  return router;
}
