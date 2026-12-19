import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import { type UpdateProfileInput, updateProfileSchema } from './admin-profile.schema.js';
import type { AdminProfileService } from './admin-profile.service.js';

/** Mounted under /admin, behind the administrator guard. */
export function createAdminProfileRouter(service: AdminProfileService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(ok(await service.get()));
  });
  router.patch('/', validateRequest({ body: updateProfileSchema }), async (req, res) => {
    res.json(ok(await service.update(req.validated.body as UpdateProfileInput)));
  });
  return router;
}
