import { type AuthChangeEvent, AuthApiError, type Session } from '@supabase/supabase-js';
import { vi } from 'vitest';
import type { AuthClient } from '@/features/auth/auth-provider';

export const ADMIN_EMAIL = 'admin@example.com';
export const CORRECT_PASSWORD = 'correct-password';

export function fakeSession(email = ADMIN_EMAIL): Session {
  return {
    access_token: 'access-token',
    refresh_token: 'refresh-token',
    expires_in: 3600,
    token_type: 'bearer',
    user: { id: 'user-1', email, app_metadata: {}, user_metadata: {}, aud: 'authenticated', created_at: '' },
  };
}

type Listener = (event: AuthChangeEvent, session: Session | null) => void;

/** In-memory stand-in for supabase.auth. Accepts CORRECT_PASSWORD for any email. */
export function createFakeAuth(initial: Session | null = null) {
  let session = initial;
  const listeners = new Set<Listener>();
  const emit = (event: AuthChangeEvent, next: Session | null) => {
    session = next;
    for (const listener of listeners) listener(event, next);
  };

  const client = {
    getSession: vi.fn(async () => ({ data: { session }, error: null })),
    onAuthStateChange: vi.fn((callback: Listener) => {
      listeners.add(callback);
      return { data: { subscription: { id: 'sub', callback, unsubscribe: () => listeners.delete(callback) } } };
    }),
    signInWithPassword: vi.fn(async ({ email, password }: { email: string; password: string }) => {
      if (password !== CORRECT_PASSWORD) {
        return { data: { user: null, session: null }, error: new AuthApiError('Invalid login credentials', 400, 'invalid_credentials') };
      }
      const next = fakeSession(email);
      emit('SIGNED_IN', next);
      return { data: { user: next.user, session: next }, error: null };
    }),
    signOut: vi.fn(async () => {
      emit('SIGNED_OUT', null);
      return { error: null };
    }),
  };

  return { client: client as unknown as AuthClient, mocks: client, emit };
}
