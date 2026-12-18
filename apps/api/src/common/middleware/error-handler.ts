import type { ErrorRequestHandler } from 'express';
import { AppError, type ErrorDetail } from '../errors/app-error.js';
import { ErrorCode } from '../errors/error-codes.js';

export interface ErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: ErrorDetail[];
    requestId?: string;
  };
}

/** Client errors raised by Express/body-parser (malformed JSON, oversized body). */
function isExposedHttpError(err: unknown): err is { status: number; message: string } {
  const e = err as { status?: unknown; expose?: unknown };
  return typeof e?.status === 'number' && e.status >= 400 && e.status < 500 && e.expose === true;
}

/**
 * Converts any error into the standard error response. Unexpected errors are
 * logged server-side and returned as a generic 500 — no messages or stack traces leak.
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let status: number;
  let body: ErrorResponse['error'];

  if (err instanceof AppError) {
    if (err.statusCode >= 500) req.log?.error({ err }, 'Application error');
    status = err.statusCode;
    body = { code: err.code, message: err.message, details: err.details };
  } else if (isExposedHttpError(err)) {
    status = err.status;
    body = { code: ErrorCode.VALIDATION_ERROR, message: err.message };
  } else {
    req.log?.error({ err }, 'Unhandled error');
    status = 500;
    body = { code: ErrorCode.INTERNAL_ERROR, message: 'An unexpected error occurred.' };
  }

  if (req.requestId) body.requestId = req.requestId;
  if (!body.details) delete body.details;

  res.status(status).json({ success: false, error: body } satisfies ErrorResponse);
};
