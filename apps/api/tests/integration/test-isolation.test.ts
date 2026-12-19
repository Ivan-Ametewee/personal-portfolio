import { describe, expect, it } from 'vitest';
import { getPrisma } from '../../src/integrations/prisma/prisma.client.js';
import { LIVE_SERVICE_VARIABLES } from '../setup.js';

describe('test isolation', () => {
  it('runs without any database or Supabase connection settings', () => {
    for (const name of LIVE_SERVICE_VARIABLES) expect(process.env[name], name).toBeUndefined();
  });

  it('cannot open a real database connection', () => {
    delete (globalThis as { prisma?: unknown }).prisma;
    expect(() => getPrisma()).toThrowError('DATABASE_URL is not set');
  });
});
