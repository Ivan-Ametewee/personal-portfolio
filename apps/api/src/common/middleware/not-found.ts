import type { RequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';

/** Fallback for unmatched routes. The message does not echo the requested path. */
export const notFound: RequestHandler = (_req, _res, next) => {
  next(AppError.notFound('The requested route does not exist.'));
};
