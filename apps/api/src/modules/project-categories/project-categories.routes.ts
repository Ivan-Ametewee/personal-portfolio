import { Router } from 'express';
import { collection } from '../../common/responses/api-response.js';
import type { ProjectCategoryService } from './project-categories.service.js';

export function createProjectCategoriesRouter(service: ProjectCategoryService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(collection(await service.listPublic()));
  });
  return router;
}
