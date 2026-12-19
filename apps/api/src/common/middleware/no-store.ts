import type { RequestHandler } from 'express';

/** Marks responses as private and uncacheable: no browser, proxy or service-worker cache may keep them. */
export const noStore: RequestHandler = (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
};
