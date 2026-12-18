import { AppError } from './app-error.js';
import { ErrorCode } from './error-codes.js';

/**
 * Service-boundary guard: application errors pass through unchanged; anything
 * else from the data layer becomes a generic DATABASE_ERROR. The original error
 * is kept as `cause` for server-side logs and never sent to clients.
 */
export async function withDatabaseErrors<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(500, ErrorCode.DATABASE_ERROR, 'A database error occurred.', undefined, { cause: error });
  }
}
