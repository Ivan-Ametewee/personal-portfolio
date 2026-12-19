import { AuthApiError, AuthRetryableFetchError, type Session } from '@supabase/supabase-js';
import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/routes';
import { signInErrorMessage } from '@/features/auth/sign-in-error';
import { ADMIN_EMAIL, CORRECT_PASSWORD, createFakeAuth, fakeSession } from './helpers/fake-auth';
import { stubAdminMe } from './helpers/fetch-stub';

function renderLogin(session: Session | null = null, state?: unknown) {
  const auth = createFakeAuth(session);
  const router = createMemoryRouter(routes, { initialEntries: [{ pathname: '/admin/login', state }] });
  render(
    <AppProviders authClient={auth.client}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { auth, router };
}

async function submit(email: string, password: string) {
  fireEvent.change(await screen.findByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginPage', () => {
  beforeEach(() => {
    stubAdminMe();
  });

  it('offers labelled email and password fields for password managers', async () => {
    renderLogin();
    const email = (await screen.findByLabelText('Email')) as HTMLInputElement;
    const password = screen.getByLabelText('Password') as HTMLInputElement;
    expect([email.type, email.autocomplete, email.required]).toEqual(['email', 'username', true]);
    expect([password.type, password.autocomplete, password.required]).toEqual(['password', 'current-password', true]);
  });

  it('shows a clear error and clears the password after a failed sign-in', async () => {
    const { auth } = renderLogin();
    await submit(ADMIN_EMAIL, 'wrong-password');
    expect((await screen.findByRole('alert')).textContent).toBe('Incorrect email or password.');
    expect((screen.getByLabelText('Password') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Email') as HTMLInputElement).value).toBe(ADMIN_EMAIL);
    expect(auth.mocks.signInWithPassword).toHaveBeenCalledWith({ email: ADMIN_EMAIL, password: 'wrong-password' });
  });

  it('establishes a session and continues to the admin dashboard', async () => {
    const { router } = renderLogin();
    await submit(ADMIN_EMAIL, CORRECT_PASSWORD);
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin');
  });

  it('returns to the admin page that required sign-in', async () => {
    const { router } = renderLogin(null, { from: { pathname: '/admin/messages' } });
    await submit(ADMIN_EMAIL, CORRECT_PASSWORD);
    expect(await screen.findByRole('heading', { level: 1, name: 'Messages' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/messages');
  });

  it('ignores redirect targets outside the admin area', async () => {
    const { router } = renderLogin(null, { from: { pathname: '//evil.example' } });
    await submit(ADMIN_EMAIL, CORRECT_PASSWORD);
    await screen.findByRole('heading', { name: 'Dashboard' });
    expect(router.state.location.pathname).toBe('/admin');
  });

  it('skips the form when already signed in', async () => {
    renderLogin(fakeSession());
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });
});

describe('signInErrorMessage', () => {
  it.each([
    [new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'), 'Incorrect email or password.'],
    [new AuthApiError('Email not confirmed', 400, 'email_not_confirmed'), 'Confirm your email address before signing in.'],
    [new AuthApiError('Rate limited', 429, 'over_request_rate_limit'), 'Too many sign-in attempts. Wait a moment and try again.'],
    [new AuthRetryableFetchError('Failed to fetch', 0), 'Unable to reach the sign-in service. Check your connection and try again.'],
    [new Error('boom'), 'Sign-in failed. Please try again.'],
  ])('maps %s', (error, message) => {
    expect(signInErrorMessage(error)).toBe(message);
  });
});
