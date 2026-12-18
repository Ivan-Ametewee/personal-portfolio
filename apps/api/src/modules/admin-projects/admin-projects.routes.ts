import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import { type CreateProjectInput, createProjectSchema } from './admin-projects.schema.js';
import type { AdminProjectService } from './admin-projects.service.js';

/** Mounted under /admin, behind the administrator guard. */
export function createAdminProjectsRouter(service: AdminProjectService): Router {
  const router = Router();
  router.post('/', validateRequest({ body: createProjectSchema }), async (req, res) => {
    res.status(201).json(ok(await service.create(req.validated.body as CreateProjectInput)));
  });
  return router;
}
