import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import {
  type CreateProjectInput,
  createProjectSchema,
  type ListAdminProjectsQuery,
  listAdminProjectsQuerySchema,
} from './admin-projects.schema.js';
import type { AdminProjectService } from './admin-projects.service.js';

/** Mounted under /admin, behind the administrator guard. */
export function createAdminProjectsRouter(service: AdminProjectService): Router {
  const router = Router();
  router.get('/', validateRequest({ query: listAdminProjectsQuerySchema }), async (req, res) => {
    res.json(ok(await service.list(req.validated.query as ListAdminProjectsQuery)));
  });
  router.post('/', validateRequest({ body: createProjectSchema }), async (req, res) => {
    res.status(201).json(ok(await service.create(req.validated.body as CreateProjectInput)));
  });
  return router;
}
