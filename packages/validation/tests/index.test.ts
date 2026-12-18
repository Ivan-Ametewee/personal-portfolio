import { describe, expect, it } from 'vitest';
import { dateOnlySchema, emailSchema, paginationQuerySchema, slugSchema, urlSchema, uuidSchema } from '../src/index.js';

const ok = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) => schema.safeParse(v).success;

describe('shared schemas', () => {
  it('validates UUIDs and slugs', () => {
    expect(ok(uuidSchema, '550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(ok(uuidSchema, 'nope')).toBe(false);
    expect(ok(slugSchema, 'regipay')).toBe(true);
    expect(ok(slugSchema, 'Not A Slug')).toBe(false);
  });

  it('applies pagination defaults and bounds', () => {
    expect(paginationQuerySchema.parse({})).toEqual({ limit: 20 });
    expect(ok(paginationQuerySchema, { limit: '101' })).toBe(false);
  });

  it('trims and validates email', () => {
    expect(emailSchema.parse('  jane@example.com ')).toBe('jane@example.com');
    expect(ok(emailSchema, 'jane@')).toBe(false);
    expect(ok(emailSchema, `${'a'.repeat(315)}@x.com`)).toBe(false);
  });

  it('accepts only http(s) URLs', () => {
    expect(ok(urlSchema, 'https://github.com/example')).toBe(true);
    expect(ok(urlSchema, 'http://localhost:5173')).toBe(true);
    expect(ok(urlSchema, 'javascript:alert(1)')).toBe(false);
    expect(ok(urlSchema, 'ftp://example.com')).toBe(false);
    expect(ok(urlSchema, 'not a url')).toBe(false);
  });

  it('accepts real calendar dates only', () => {
    expect(ok(dateOnlySchema, '2025-09-01')).toBe(true);
    expect(ok(dateOnlySchema, '2025-02-30')).toBe(false);
    expect(ok(dateOnlySchema, '2025-09-01T00:00:00Z')).toBe(false);
    expect(ok(dateOnlySchema, '01/09/2025')).toBe(false);
  });
});
