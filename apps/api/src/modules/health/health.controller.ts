import type { RequestHandler } from 'express';
import { ok } from '../../common/responses/api-response.js';

export const SERVICE_NAME = 'personal-portfolio-api';

/** Liveness: confirms the process is running. Deliberately has no dependencies. */
export const getLiveness: RequestHandler = (_req, res) => {
  res.status(200).json(ok({ status: 'ok', service: SERVICE_NAME }));
};
