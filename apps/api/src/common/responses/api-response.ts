export interface SuccessResponse<T> {
  success: true;
  data: T;
}

export interface Collection<T> {
  items: T[];
  nextCursor?: string | null;
}

export type CollectionResponse<T> = SuccessResponse<Collection<T>>;

/** `{ success: true, data }` for a single resource. */
export function ok<T>(data: T): SuccessResponse<T> {
  return { success: true, data };
}

/**
 * `{ success: true, data: { items, nextCursor } }` for a collection.
 * Omit `nextCursor` for non-paginated collections.
 */
export function collection<T>(items: T[], nextCursor?: string | null): CollectionResponse<T> {
  return ok(nextCursor === undefined ? { items } : { items, nextCursor });
}
