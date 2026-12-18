import { ErrorCode } from '../common/errors/error-codes.js';
import { jsonResponse, ref } from './openapi-helpers.js';

const nullable = (type: string, extra: Record<string, unknown> = {}) => ({ type: [type, 'null'], ...extra });

/** Response schemas mirroring the DTO mappers. Request schemas come from Zod (see openapi-helpers). */
export const schemas: Record<string, Record<string, unknown>> = {
  ErrorResponse: {
    type: 'object',
    required: ['success', 'error'],
    properties: {
      success: { const: false },
      error: {
        type: 'object',
        required: ['code', 'message', 'requestId'],
        properties: {
          code: { type: 'string', enum: Object.values(ErrorCode) },
          message: { type: 'string' },
          details: {
            type: 'array',
            items: { type: 'object', required: ['field', 'message'], properties: { field: { type: 'string' }, message: { type: 'string' } } },
          },
          requestId: { type: 'string' },
        },
      },
    },
    example: {
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'The request contains invalid fields.', details: [{ field: 'email', message: 'A valid email address is required.' }], requestId: '7799537e-abe6-4cb7-a1e1-aaa8e08cd681' },
    },
  },
  DateOnly: { type: 'string', format: 'date', example: '2026-01-01' },
  NullableDateOnly: nullable('string', { format: 'date' }),
};

const error = (description: string) => jsonResponse(description, ref('ErrorResponse'));

export const errorResponses = {
  E400: error('Validation failed (`VALIDATION_ERROR`) or the cursor is invalid (`INVALID_CURSOR`).'),
  E401: error('Missing, invalid or expired bearer token (`UNAUTHORIZED`).'),
  E403: error('Authenticated, but not an active administrator (`FORBIDDEN`).'),
  E404: error('Resource not found (`NOT_FOUND`).'),
  E409: error('Unique or state conflict (`CONFLICT`).'),
  E413: error('Upload exceeds the configured limit (`FILE_TOO_LARGE`).'),
  E415: error('File content is not a supported type (`INVALID_FILE_TYPE`).'),
  E429: error('Too many requests (`RATE_LIMIT_EXCEEDED`).'),
  E500: error('Unexpected server, database or storage error (`INTERNAL_ERROR`, `DATABASE_ERROR`, `STORAGE_ERROR`).'),
  E503: error('A required dependency is unavailable.'),
};
