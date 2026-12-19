import type { Session } from '@supabase/supabase-js';
import { QueryClient } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/routes';
import { ADMIN_EMAIL, CORRECT_PASSWORD, createFakeAuth, fakeSession } from './helpers/fake-auth';
import { stubAdminMe } from './helpers/fetch-stub';

function renderAdmin(path: string, session: Session | null, queryClient?: QueryClient) {
  const auth = createFakeAuth(session);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AppProviders authClient={auth.client} queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { auth, router };
}

async function signIn() {
  fireEvent.change(await screen.findByLabelText('Email'), { target: { value: ADMIN_EMAIL } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: CORRECT_PASSWORD } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('RequireAdmin', () => {
  it('redirects signed-out visitors to login and returns them afterwards', async () => {
    const fetchSpy = stubAdminMe();
    const { router } = renderAdmin('/admin/messages', null);
    expect(await screen.findByRole('heading', { name: 'Administrator sign in' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/login');
    expect(fetchSpy).not.toHaveBeenCalled();

    await signIn();
    expect(await screen.findByRole('heading', { level: 1, name: 'Messages' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/messages');
  });

  it('lets a verified administrator in, asking the API with the session token', async () => {
    const fetchSpy = stubAdminMe();
    renderAdmin('/admin/projects', fakeSession());
    expect(await screen.findByRole('heading', { level: 1, name: 'Projects' })).toBeTruthy();
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe('http://api.test/api/v1/admin/me');
    expect(new Headers(init!.headers).get('Authorization')).toBe('Bearer access-token');
  });

  it('renders nothing protected until the session and access are known', async () => {
    stubAdminMe();
    const auth = createFakeAuth(fakeSession());
    let restore: () => void = () => {};
    auth.mocks.getSession.mockImplementationOnce(
      () => new Promise((resolve) => (restore = () => resolve({ data: { session: fakeSession() }, error: null }))),
    );
    render(
      <AppProviders authClient={auth.client}>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/admin'] })} />
      </AppProviders>,
    );
    expect(screen.getByRole('status').textContent).toBe('Checking your access…');
    expect(screen.queryByRole('heading', { name: 'Dashboard' })).toBeNull();
    await act(async () => restore());
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });

  it('signs out an account that is not an administrator and says why', async () => {
    stubAdminMe({ status: 403 });
    const { auth, router } = renderAdmin('/admin', fakeSession('user@example.com'));
    expect((await screen.findByRole('alert')).textContent).toBe('This account does not have administrator access.');
    expect(router.state.location.pathname).toBe('/admin/login');
    expect(auth.mocks.signOut).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('heading', { name: 'Dashboard' })).toBeNull();
  });

  it('re-checks access after a rejected account signs out and an administrator signs in', async () => {
    stubAdminMe({ status: 403 }, { status: 200 });
    renderAdmin('/admin', fakeSession('user@example.com'));
    await screen.findByText('This account does not have administrator access.');
    await signIn();
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('treats a token the API rejects as an expired session', async () => {
    stubAdminMe({ status: 401 });
    renderAdmin('/admin', fakeSession());
    expect((await screen.findByRole('alert')).textContent).toBe('Your session has expired. Please sign in again.');
  });

  it('offers a retry when access cannot be verified', async () => {
    stubAdminMe({ status: 500 }, { status: 200 });
    // Automatic retries are covered by the query client tests; switch them off here.
    renderAdmin('/admin', fakeSession(), new QueryClient({ defaultOptions: { queries: { retry: false } } }));
    expect(await screen.findByText('We could not verify your access right now.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });

  it('sends visitors whose session ends mid-visit back to login', async () => {
    stubAdminMe();
    const { auth, router } = renderAdmin('/admin', fakeSession());
    await screen.findByRole('heading', { name: 'Dashboard' });
    act(() => auth.emit('SIGNED_OUT', null));
    expect(await screen.findByRole('heading', { name: 'Administrator sign in' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/login');
  });
});
