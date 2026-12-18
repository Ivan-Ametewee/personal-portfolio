import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import type { AppConfig } from '../app.js';
import { createOpenApiDocument } from './openapi.js';
import { apiPaths } from './paths/index.js';

export const DOCS_PATH = '/api-docs';
export const DOCS_JSON_PATH = '/api-docs.json';

/** Docs are on by default outside production; production must opt in with API_DOCS_ENABLED=true. */
export function docsEnabled(config: Pick<AppConfig, 'NODE_ENV' | 'API_DOCS_ENABLED'>): boolean {
  return config.API_DOCS_ENABLED ?? config.NODE_ENV !== 'production';
}

export function createDocsRouter(): Router {
  const document = createOpenApiDocument(apiPaths);
  const router = Router();
  router.get(DOCS_JSON_PATH, (_req, res) => {
    res.json(document);
  });
  router.use(
    DOCS_PATH,
    swaggerUi.serve,
    swaggerUi.setup(document, {
      customSiteTitle: 'Personal Portfolio API',
      // Do not keep bearer tokens in browser storage between visits.
      swaggerOptions: { persistAuthorization: false },
    }),
  );
  return router;
}
