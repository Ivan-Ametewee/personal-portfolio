import { Router } from 'express';
import { collection, ok } from '../../common/responses/api-response.js';
import { idParamsSchema } from '../../common/validation/schemas.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import {
  type CreateEducationInput,
  createEducationSchema,
  type UpdateEducationInput,
  updateEducationSchema,
} from './admin-education.schema.js';
import type { AdminEducationService } from './admin-education.service.js';

/** Mounted under /admin, behind the administrator guard. */
export function createAdminEducationRouter(service: AdminEducationService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(collection(await service.list()));
  });
  router.post('/', validateRequest({ body: createEducationSchema }), async (req, res) => {
    res.status(201).json(ok(await service.create(req.validated.body as CreateEducationInput)));
  });
  router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateEducationSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.update(id, req.validated.body as UpdateEducationInput)));
  });
  router.delete('/:id', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    await service.delete(id);
    res.status(204).end();
  });
  return router;
}
