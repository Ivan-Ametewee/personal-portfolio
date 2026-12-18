import express, { type Express } from 'express';
import helmet from 'helmet';
import { errorHandler } from './common/middleware/error-handler.js';
import { notFound } from './common/middleware/not-found.js';
import { requestId } from './common/middleware/request-id.js';
import { createCors } from './config/cors.js';
import type { Env } from './config/env.js';
import { createLogger, createRequestLogger } from './config/logger.js';
import { createDocsRouter, docsEnabled } from './docs/swagger.js';
import { API_V1_PREFIX, createV1Router } from './routes/v1.js';
import type { AppServices } from './services.js';

export type AppConfig = Pick<Env, 'NODE_ENV' | 'FRONTEND_URL'> &
  Partial<Pick<Env, 'TRUST_PROXY' | 'CONTACT_RATE_LIMIT_MAX' | 'CONTACT_RATE_LIMIT_WINDOW_MS' | 'API_DOCS_ENABLED'>>;

export const JSON_BODY_LIMIT = '100kb';

export function createApp(config: AppConfig, services: AppServices): Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', config.TRUST_PROXY ?? 0);
  app.use(requestId);
  app.use(createRequestLogger(createLogger(config.NODE_ENV)));
  app.use(helmet());
  app.use(createCors(config.FRONTEND_URL));
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  if (docsEnabled(config)) app.use(createDocsRouter());
  app.use(API_V1_PREFIX, createV1Router(services, config));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
