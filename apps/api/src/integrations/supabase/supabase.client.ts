import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Env } from '../../config/env.js';

export type SupabaseServerConfig = Pick<Env, 'SUPABASE_URL' | 'SUPABASE_SERVICE_ROLE_KEY'>;

/**
 * Backend-only Supabase client using the service-role key (bypasses RLS).
 * Never import this from frontend code or expose the key in responses or logs.
 * Stateless: the server never persists or refreshes user sessions.
 */
export function createSupabaseServerClient(config: SupabaseServerConfig): SupabaseClient {
  return createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Defers client creation until first use, so building the app needs no network or credentials. */
export function lazySupabaseServerClient(config: SupabaseServerConfig): () => SupabaseClient {
  let client: SupabaseClient | undefined;
  return () => (client ??= createSupabaseServerClient(config));
}
