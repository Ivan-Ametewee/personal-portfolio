import { uuidSchema } from '@portfolio/validation';
import { Router } from 'express';
import { z } from 'zod';
import { collection } from '../../common/responses/api-response.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import type { TechnologyService } from './technologies.service.js';

export const listTechnologiesQuerySchema = z.strictObject({ projectId: uuidSchema.optional() });

export function createTechnologiesRouter(service: TechnologyService): Router {
  const router = Router();
  router.get('/', validateRequest({ query: listTechnologiesQuerySchema }), async (req, res) => {
    const { projectId } = req.validated.query as z.infer<typeof listTechnologiesQuerySchema>;
    res.json(collection(await service.listPublic(projectId)));
  });
  return router;
}
