import { Router } from 'express';
import { collection, ok } from '../../common/responses/api-response.js';
import { slugParamsSchema } from '../../common/validation/schemas.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import { type ListProjectsQuery, listProjectsQuerySchema } from './projects.schema.js';
import type { ProjectService } from './projects.service.js';

export function createProjectsRouter(service: ProjectService): Router {
  const router = Router();

  router.get('/', validateRequest({ query: listProjectsQuerySchema }), async (req, res) => {
    res.json(ok(await service.listPublished(req.validated.query as ListProjectsQuery)));
  });

  // Registered before any /:slug route so "featured" is never treated as a slug.
  router.get('/featured', async (_req, res) => {
    res.json(collection(await service.listFeatured()));
  });

  router.get('/:slug', validateRequest({ params: slugParamsSchema }), async (req, res) => {
    const { slug } = req.validated.params as { slug: string };
    res.json(ok(await service.getPublishedBySlug(slug)));
  });

  return router;
}
