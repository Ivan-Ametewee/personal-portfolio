import type { RequestHandler } from 'express';
import type { z } from 'zod';
import { AppError, type ErrorDetail } from '../errors/app-error.js';

type Location = 'params' | 'query' | 'body';
export type RequestSchemas = Partial<Record<Location, z.ZodType>>;

export interface ValidatedInput {
  params?: unknown;
  query?: unknown;
  body?: unknown;
}

declare global {
  namespace Express {
    interface Request {
      /** Parsed, schema-validated input. Controllers must read from here, not req.body/query/params. */
      validated: ValidatedInput;
    }
  }
}

const LOCATIONS: Location[] = ['params', 'query', 'body'];

/**
 * Validates request params, query and body with Zod. Invalid input is rejected
 * with 400 VALIDATION_ERROR listing each invalid field. Parsed values (with
 * coercions and defaults applied) are exposed on `req.validated`.
 */
export function validateRequest(schemas: RequestSchemas): RequestHandler {
  return (req, _res, next) => {
    const details: ErrorDetail[] = [];
    const validated: ValidatedInput = {};

    for (const location of LOCATIONS) {
      const schema = schemas[location];
      if (!schema) continue;
      const result = schema.safeParse(req[location] ?? {});
      if (result.success) {
        validated[location] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ field: issue.path.length ? issue.path.join('.') : location, message: issue.message });
        }
      }
    }

    if (details.length) return next(AppError.validation(details));
    req.validated = validated;
    next();
  };
}
