import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers';
import { useAuth } from '@/features/auth/auth-provider';
import { apiClient } from '@/lib/api/api-client';
import { endpoints } from '@/lib/api/endpoints';
import { getSupabase } from '@/lib/supabase/supabase-client';
import { readSupabaseConfig } from '@/lib/supabase/supabase-config';
import { createFakeAuth, fakeSession } from './helpers/fake-auth';

function Status() {
  const { status, session } = useAuth();
  return (
    <p>
      {status}
      {session ? ` as ${session.user.email}` : ''}
    </p>
  );
}

describe('AuthProvider', () => {
  it('restores a stored session', async () => {
    const { client } = createFakeAuth(fakeSession());
    render(
      <AppProviders authClient={client}>
        <Status />
      </AppProviders>,
    );
    expect(screen.getByText('loading')).toBeTruthy();
    expect(await screen.findByText('authenticated as admin@example.com')).toBeTruthy();
  });

  it('reports no session as unauthenticated', async () => {
    const { client } = createFakeAuth(null);
    render(
      <AppProviders authClient={client}>
        <Status />
      </AppProviders>,
    );
    expect(await screen.findByText('unauthenticated')).toBeTruthy();
  });

  it('follows sign-out and expiry events', async () => {
    const { client, emit } = createFakeAuth(fakeSession());
    render(
      <AppProviders authClient={client}>
        <Status />
      </AppProviders>,
    );
    await screen.findByText(/^authenticated/);
    act(() => emit('SIGNED_OUT', null));
    expect(screen.getByText('unauthenticated')).toBeTruthy();
  });

  it('gives the API client the current access token', async () => {
    const { client } = createFakeAuth(fakeSession());
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('{"success":true,"data":{}}', { status: 200 }));
    render(
      <AppProviders authClient={client}>
        <Status />
      </AppProviders>,
    );
    await screen.findByText(/^authenticated/);
    await apiClient.get(endpoints.admin.me);
    const headers = new Headers(fetchSpy.mock.calls[0]![1]!.headers);
    expect(headers.get('Authorization')).toBe('Bearer access-token');
    fetchSpy.mockRestore();
  });
});

describe('Supabase configuration', () => {
  const url = 'https://project.supabase.co';
  const jwt = (role: string) => `x.${btoa(JSON.stringify({ role })).replace(/=+$/, '')}.y`;

  it('accepts publishable and anon keys', () => {
    expect(readSupabaseConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: 'sb_publishable_abc' }).anonKey).toBe('sb_publishable_abc');
    expect(readSupabaseConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: jwt('anon') }).url).toBe(url);
  });

  it('refuses secret and service-role keys', () => {
    expect(() => readSupabaseConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: 'sb_secret_abc' })).toThrow(/secret key/);
    expect(() => readSupabaseConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: jwt('service_role') })).toThrow(/secret key/);
  });

  it('requires both values', () => {
    expect(() => readSupabaseConfig({ VITE_SUPABASE_URL: url })).toThrow(/must be set/);
  });

  it('creates one shared client from the environment', () => {
    expect(getSupabase()).toBe(getSupabase());
    expect(typeof getSupabase().auth.getSession).toBe('function');
  });
});
