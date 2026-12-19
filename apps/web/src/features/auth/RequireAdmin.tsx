import { useQuery } from '@tanstack/react-query';
import { type ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/api-error';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from './auth-provider';

export type AdminMe = { id: string; email: string | null; role: string; active: true };

function StatusScreen({ children }: { children: ReactNode }) {
  return <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">{children}</main>;
}

/**
 * Keeps signed-out visitors and non-administrators out of the admin screens.
 * This is a navigation convenience only: the API authorizes every admin request on its own.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { status, signOut } = useAuth();
  const location = useLocation();
  const me = useQuery({
    queryKey: queryKeys.admin.me,
    queryFn: ({ signal }) => apiClient.get<AdminMe>(endpoints.admin.me, { signal }),
    enabled: status === 'authenticated',
  });

  const rejection = me.error instanceof ApiError && (me.error.status === 401 || me.error.status === 403) ? me.error.status : null;
  useEffect(() => {
    if (rejection) void signOut(rejection === 403 ? 'not-admin' : 'session-expired');
  }, [rejection, signOut]);

  if (status === 'unauthenticated') return <Navigate to="/admin/login" replace state={{ from: location }} />;

  if (status === 'loading' || me.isPending || rejection) {
    return (
      <StatusScreen>
        <LoadingState label="Checking your access…" />
      </StatusScreen>
    );
  }

  if (me.isError) {
    return (
      <StatusScreen>
        <ErrorState title="We could not verify your access right now." error={me.error} onRetry={() => void me.refetch()} />
      </StatusScreen>
    );
  }

  return children;
}
