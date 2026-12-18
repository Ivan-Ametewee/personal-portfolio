import { afterEach, describe, expect, it } from 'vitest';
import { getPrisma } from '../../src/integrations/prisma/prisma.client.js';

const ORIGINAL = process.env.DATABASE_URL;

afterEach(() => {
  process.env.DATABASE_URL = ORIGINAL;
  delete (globalThis as { prisma?: unknown }).prisma;
});

describe('getPrisma', () => {
  it('returns the same instance on every call', () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';
    expect(getPrisma()).toBe(getPrisma());
  });

  it('fails clearly when DATABASE_URL is missing', () => {
    delete process.env.DATABASE_URL;
    expect(() => getPrisma()).toThrowError('DATABASE_URL is not set');
  });
});
