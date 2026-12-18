import { describe, expect, it } from 'vitest';
import { EnvValidationError, loadEnv } from '../../src/config/env.js';

const valid = {
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
  DIRECT_URL: 'postgresql://user:pass@localhost:5432/db',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_ANON_KEY: 'anon',
  SUPABASE_SERVICE_ROLE_KEY: 'very-secret-service-role',
  FRONTEND_URL: 'http://localhost:5173',
};

describe('loadEnv', () => {
  it('parses valid configuration and applies defaults', () => {
    const env = loadEnv(valid);
    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(3000);
  });

  it('coerces PORT to a number', () => {
    expect(loadEnv({ ...valid, PORT: '8080' }).PORT).toBe(8080);
  });

  it('names missing variables', () => {
    const { FRONTEND_URL: _omit, ...missing } = valid;
    expect(() => loadEnv(missing)).toThrowError(/FRONTEND_URL/);
  });

  it('never includes secret values in the error', () => {
    try {
      loadEnv({ ...valid, SUPABASE_URL: 'not-a-url', PORT: 'abc' });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(EnvValidationError);
      expect((error as EnvValidationError).variables).toEqual(['PORT', 'SUPABASE_URL']);
      expect(String(error)).not.toContain('very-secret-service-role');
      expect(String(error)).not.toContain('not-a-url');
    }
  });
});
