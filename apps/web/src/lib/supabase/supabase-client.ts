import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readSupabaseConfig } from './supabase-config';

let client: SupabaseClient | undefined;

/** Browser Supabase client, used only for administrator authentication. Created on first use. */
export function getSupabase(): SupabaseClient {
  if (!client) {
    const { url, anonKey } = readSupabaseConfig(import.meta.env);
    client = createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
  }
  return client;
}
