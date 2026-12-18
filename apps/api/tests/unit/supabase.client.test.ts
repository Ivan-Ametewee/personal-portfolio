import { describe, expect, it, vi } from 'vitest';

const createClient = vi.fn(() => ({ auth: {} }));
vi.mock('@supabase/supabase-js', () => ({ createClient }));

const { createSupabaseServerClient, lazySupabaseServerClient } = await import(
  '../../src/integrations/supabase/supabase.client.js'
);

const config = { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'service-role-key' };

describe('Supabase server client', () => {
  it('initializes from validated config as a stateless server client', () => {
    createSupabaseServerClient(config);
    expect(createClient).toHaveBeenCalledWith('https://example.supabase.co', 'service-role-key', {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  });

  it('creates the client lazily, once', () => {
    createClient.mockClear();
    const get = lazySupabaseServerClient(config);
    expect(createClient).not.toHaveBeenCalled();
    expect(get()).toBe(get());
    expect(createClient).toHaveBeenCalledTimes(1);
  });
});
