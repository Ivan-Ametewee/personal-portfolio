import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import { type ListProjectsQuery, listProjectsQuerySchema } from './projects.schema.js';
import type { ProjectService } from './projects.service.js';

export function createProjectsRouter(service: ProjectService): Router {
  const router = Router();

  router.get('/', validateRequest({ query: listProjectsQuerySchema }), async (req, res) => {
    res.json(ok(await service.listPublished(req.validated.query as ListProjectsQuery)));
  });

  return router;
}
