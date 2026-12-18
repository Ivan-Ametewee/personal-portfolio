import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { AppError } from '../errors/app-error.js';
import { ErrorCode } from '../errors/error-codes.js';

export interface RateLimitOptions {
  /** Maximum requests per client within the window. */
  max: number;
  windowMs: number;
}

/** Per-IP limiter whose rejections use the standard error format (429 RATE_LIMIT_EXCEEDED). */
export function createRateLimit({ max, windowMs }: RateLimitOptions): RequestHandler {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, ErrorCode.RATE_LIMIT_EXCEEDED, 'Too many requests. Please try again later.'));
    },
  });
}
