/** Collection responses: `data` is `{ items, nextCursor? }`; nextCursor is present when more pages exist. */
export type Collection<T> = { items: T[]; nextCursor?: string };
