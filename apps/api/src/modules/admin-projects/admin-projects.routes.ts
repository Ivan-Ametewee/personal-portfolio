import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { idParamsSchema } from '../../common/validation/schemas.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import {
  type CreateProjectInput,
  createProjectSchema,
  type ListAdminProjectsQuery,
  listAdminProjectsQuerySchema,
  type UpdateProjectInput,
  updateProjectSchema,
} from './admin-projects.schema.js';
import type { AdminProjectService } from './admin-projects.service.js';

/** Mounted under /admin, behind the administrator guard. */
export function createAdminProjectsRouter(service: AdminProjectService): Router {
  const router = Router();
  router.get('/', validateRequest({ query: listAdminProjectsQuerySchema }), async (req, res) => {
    res.json(ok(await service.list(req.validated.query as ListAdminProjectsQuery)));
  });
  router.get('/:id', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.getById(id)));
  });
  router.post('/', validateRequest({ body: createProjectSchema }), async (req, res) => {
    res.status(201).json(ok(await service.create(req.validated.body as CreateProjectInput)));
  });
  router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateProjectSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.update(id, req.validated.body as UpdateProjectInput)));
  });
  router.delete('/:id', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    await service.delete(id);
    res.status(204).end();
  });
  router.post('/:id/publish', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.publish(id)));
  });
  router.post('/:id/unpublish', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.unpublish(id)));
  });
  router.post('/:id/archive', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.archive(id)));
  });
  return router;
}
