import { QueryClient } from '@tanstack/react-query';

const MAX_QUERY_RETRIES = 2;

/** Errors carrying an HTTP status below 500 (validation, auth, not found) will not succeed on retry. */
function isClientError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('status' in error)) return false;
  const { status } = error as { status: unknown };
  return typeof status === 'number' && status >= 400 && status < 500;
}

/**
 * Defaults:
 * - Queries stay fresh for 60 s; portfolio content changes rarely, so this avoids refetching on every mount.
 * - Unused query data is garbage-collected after 5 minutes.
 * - Failed queries retry up to 2 times (exponential backoff), except for 4xx responses.
 * - Mutations never retry automatically, so a write is not repeated behind the user's back.
 * - Queries run once even when the browser reports being offline, so the service worker can answer from
 *   its cache; only their retries wait for the connection.
 * - Mutations are never paused for the connection: offline they fail at once instead of being held and
 *   sent later, so nothing is replayed behind the user's back.
 * - After a successful mutation, call queryClient.invalidateQueries({ queryKey }) for the affected data.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) => !isClientError(error) && failureCount < MAX_QUERY_RETRIES,
        networkMode: 'offlineFirst',
      },
      mutations: { retry: false, networkMode: 'always' },
    },
  });
}
