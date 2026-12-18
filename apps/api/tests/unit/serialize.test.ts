import { describe, expect, it } from 'vitest';
import { type Mapper, toDateOnly, toIsoTimestamp, toStringArray } from '../../src/common/mapping/serialize.js';

describe('date serialization', () => {
  it('keeps DATE values as calendar dates', () => {
    expect(toDateOnly(new Date('2025-09-01T00:00:00.000Z'))).toBe('2025-09-01');
    expect(toDateOnly(null)).toBeNull();
  });

  it('serializes timestamps as ISO 8601 UTC', () => {
    expect(toIsoTimestamp(new Date('2026-01-01T10:00:00+02:00'))).toBe('2026-01-01T08:00:00.000Z');
    expect(toIsoTimestamp(null)).toBeNull();
  });
});

describe('toStringArray', () => {
  it('keeps only strings from JSON arrays', () => {
    expect(toStringArray(['a', 1, 'b', null])).toEqual(['a', 'b']);
    expect(toStringArray({ not: 'array' })).toEqual([]);
  });
});

describe('Mapper convention', () => {
  type Row = { id: string; title: string; published: boolean; internalNotes: string; createdAt: Date };
  type Dto = { id: string; title: string; createdAt: string };
  const toDto: Mapper<Row, Dto> = (r) => ({ id: r.id, title: r.title, createdAt: toIsoTimestamp(r.createdAt) });

  it('omits fields that are not explicitly mapped', () => {
    const dto = toDto({ id: '1', title: 'T', published: false, internalNotes: 'secret', createdAt: new Date(0) });
    expect(dto).toEqual({ id: '1', title: 'T', createdAt: '1970-01-01T00:00:00.000Z' });
    expect(JSON.stringify(dto)).not.toContain('secret');
  });
});
