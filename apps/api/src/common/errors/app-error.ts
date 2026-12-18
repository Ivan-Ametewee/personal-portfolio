import { ErrorCode } from './error-codes.js';

export interface ErrorDetail {
  field: string;
  message: string;
}

/**
 * An expected error whose message is safe to return to clients.
 * Anything that is not an AppError is treated as unexpected and hidden.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: ErrorDetail[],
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = 'AppError';
  }

  static validation(details: ErrorDetail[], message = 'The request contains invalid fields.') {
    return new AppError(400, ErrorCode.VALIDATION_ERROR, message, details);
  }

  static unauthorized(message = 'Authentication is required.') {
    return new AppError(401, ErrorCode.UNAUTHORIZED, message);
  }

  static forbidden(message = 'You do not have permission to perform this action.') {
    return new AppError(403, ErrorCode.FORBIDDEN, message);
  }

  static notFound(message = 'The requested resource was not found.') {
    return new AppError(404, ErrorCode.NOT_FOUND, message);
  }

  static conflict(message: string) {
    return new AppError(409, ErrorCode.CONFLICT, message);
  }
}
