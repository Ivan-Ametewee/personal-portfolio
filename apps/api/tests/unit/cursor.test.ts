import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { AppError } from '../../src/common/errors/app-error.js';
import { decodeCursor, encodeCursor, paginationQuerySchema, toPage } from '../../src/common/pagination/cursor.js';

describe('paginationQuerySchema', () => {
  it('defaults the limit to 20', () => {
    expect(paginationQuerySchema.parse({})).toEqual({ limit: 20 });
  });

  it.each([
    ['1', 1],
    ['100', 100],
    ['35', 35],
  ])('accepts limit=%s', (raw, expected) => {
    expect(paginationQuerySchema.parse({ limit: raw }).limit).toBe(expected);
  });

  it.each(['0', '101', '-5', '2.5', 'abc', ''])('rejects limit=%j', (raw) => {
    expect(paginationQuerySchema.safeParse({ limit: raw }).success).toBe(false);
  });

  it('rejects an oversized cursor string', () => {
    expect(paginationQuerySchema.safeParse({ cursor: 'x'.repeat(513) }).success).toBe(false);
  });
});

describe('cursor encoding', () => {
  const schema = z.object({ createdAt: z.iso.datetime(), id: z.uuid() });
  const payload = { createdAt: '2026-01-01T00:00:00.000Z', id: '550e8400-e29b-41d4-a716-446655440000' };

  it('round-trips a payload', () => {
    expect(decodeCursor(encodeCursor(payload), schema)).toEqual(payload);
  });

  it.each([
    ['not base64 json', 'not-a-cursor'],
    ['wrong shape', encodeCursor({ foo: 'bar' })],
    ['tampered id', encodeCursor({ ...payload, id: 'x' })],
  ])('rejects a %s cursor with INVALID_CURSOR', (_label, cursor) => {
    try {
      decodeCursor(cursor, schema);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect(error).toMatchObject({ statusCode: 400, code: 'INVALID_CURSOR' });
    }
  });
});

describe('toPage', () => {
  const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  it('returns a next cursor when an extra row exists', () => {
    const page = toPage(rows, 2, (r) => ({ id: r.id }));
    expect(page.items).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(page.nextCursor).toBe(encodeCursor({ id: 'b' }));
  });

  it('returns nextCursor null on the last page', () => {
    expect(toPage(rows, 3, (r) => r.id)).toEqual({ items: rows, nextCursor: null });
    expect(toPage([], 20, () => null)).toEqual({ items: [], nextCursor: null });
  });
});
