import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import { ErrorCode } from '../../src/common/errors/error-codes.js';

describe('AppError', () => {
  it('carries status, code, message and details', () => {
    const error = new AppError(422, ErrorCode.CONFLICT, 'Bad state', [{ field: 'x', message: 'y' }]);
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({ statusCode: 422, code: 'CONFLICT', message: 'Bad state' });
    expect(error.details).toEqual([{ field: 'x', message: 'y' }]);
  });

  it.each([
    [AppError.validation([{ field: 'email', message: 'Invalid' }]), 400, 'VALIDATION_ERROR'],
    [AppError.unauthorized(), 401, 'UNAUTHORIZED'],
    [AppError.forbidden(), 403, 'FORBIDDEN'],
    [AppError.notFound(), 404, 'NOT_FOUND'],
    [AppError.conflict('Duplicate slug'), 409, 'CONFLICT'],
  ])('factory produces %#', (error, status, code) => {
    expect(error.statusCode).toBe(status);
    expect(error.code).toBe(code);
  });

  it('represents field-level validation details', () => {
    expect(AppError.validation([{ field: 'email', message: 'Invalid' }]).details).toHaveLength(1);
  });
});
