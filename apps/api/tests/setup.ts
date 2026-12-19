/**
 * Tests run against fake services only. Connection settings are removed even if the shell or an IDE
 * provides them, so a test that forgets a fake fails instead of reading or changing real data.
 */
export const LIVE_SERVICE_VARIABLES = ['DATABASE_URL', 'DIRECT_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'] as const;

for (const name of LIVE_SERVICE_VARIABLES) delete process.env[name];
