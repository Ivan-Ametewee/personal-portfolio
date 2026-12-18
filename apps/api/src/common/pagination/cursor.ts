import { z } from 'zod';
import { AppError } from '../errors/app-error.js';
import { ErrorCode } from '../errors/error-codes.js';
import type { Collection } from '../responses/api-response.js';

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

/** `?limit=&cursor=` query parameters (api-specification.md §2.5). */
export const paginationQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int('Limit must be a whole number.')
    .min(1, 'Limit must be at least 1.')
    .max(MAX_PAGE_SIZE, `Limit must be at most ${MAX_PAGE_SIZE}.`)
    .default(DEFAULT_PAGE_SIZE),
  cursor: z.string().min(1).max(512).optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

/** Opaque cursor: base64url-encoded JSON of the last item's sort keys. */
export function encodeCursor(payload: unknown): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

/** Decodes and validates a cursor against the expected payload shape. */
export function decodeCursor<T extends z.ZodType>(cursor: string, schema: T): z.output<T> {
  try {
    const result = schema.safeParse(JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')));
    if (result.success) return result.data;
  } catch {
    // fall through: malformed base64 or JSON
  }
  throw new AppError(400, ErrorCode.INVALID_CURSOR, 'The pagination cursor is invalid.');
}

/**
 * Builds a page from `limit + 1` rows fetched in a deterministic order.
 * The extra row only signals that another page exists.
 */
export function toPage<T>(rows: T[], limit: number, cursorOf: (item: T) => unknown): Required<Collection<T>> {
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  return { items, nextCursor: rows.length > limit && last !== undefined ? encodeCursor(cursorOf(last)) : null };
}
