import { describe, expect, it } from 'vitest';
import { collection, ok } from '../../src/common/responses/api-response.js';

describe('api-response', () => {
  it('wraps a single resource', () => {
    expect(ok({ id: '1' })).toEqual({ success: true, data: { id: '1' } });
  });

  it('wraps a paginated collection', () => {
    expect(collection([1, 2], null)).toEqual({
      success: true,
      data: { items: [1, 2], nextCursor: null },
    });
  });

  it('wraps a non-paginated collection without nextCursor', () => {
    expect(collection([])).toEqual({ success: true, data: { items: [] } });
  });
});
