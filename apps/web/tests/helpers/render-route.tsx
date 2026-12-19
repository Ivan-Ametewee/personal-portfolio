import type { Session } from '@supabase/supabase-js';
import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/routes';
import { createFakeAuth } from './fake-auth';

/** Renders the real route tree at `path`. Queries do not retry, so error states appear immediately. */
export function renderRoute(path: string, { session = null }: { session?: Session | null } = {}) {
  const auth = createFakeAuth(session);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(
    <AppProviders authClient={auth.client} queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { ...view, auth, router, queryClient };
}
