import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROJECT_STATUS_LABELS, PROJECT_TYPE_LABELS, TECHNOLOGY_CATEGORY_LABELS } from '@/features/projects/project-status';
import { TECHNOLOGY_CATEGORIES } from '@/features/admin-technologies/technology-form.schema';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { ApiError } from '@/lib/api/api-error';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { linesToList, listToLines } from '@/lib/forms/lines';
import { splitParagraphs } from '@/lib/paragraphs';

describe('linesToList and listToLines', () => {
  it('keeps trimmed, non-empty lines in order', () => {
    expect(linesToList('  React \n\n\tNode.js\r\n   \nPostgreSQL')).toEqual(['React', 'Node.js', 'PostgreSQL']);
    expect(linesToList('')).toEqual([]);
  });

  it('round-trips a list', () => {
    const items = ['First entry', 'Second entry'];
    expect(linesToList(listToLines(items))).toEqual(items);
  });
});

describe('splitParagraphs', () => {
  it('splits on blank lines, including lines holding only spaces', () => {
    expect(splitParagraphs('One.\nStill one.\n\nTwo.\n   \n\nThree.  ')).toEqual(['One.\nStill one.', 'Two.', 'Three.']);
  });

  it('returns nothing for empty values', () => {
    expect(splitParagraphs(null)).toEqual([]);
    expect(splitParagraphs(undefined)).toEqual([]);
    expect(splitParagraphs(' \n\n ')).toEqual([]);
  });
});

describe('applyApiFieldErrors', () => {
  const validation = (details: unknown) => new ApiError({ status: 400, code: 'VALIDATION_ERROR', message: 'Invalid input.', details });

  it('puts each known field error on its field and focuses only the first', () => {
    const setError = vi.fn();
    const applied = applyApiFieldErrors(
      validation([
        { field: 'email', message: 'Enter a valid email.' },
        { field: 'unknownField', message: 'Ignored.' },
        { field: 'message', message: 'Too short.' },
        { nonsense: true },
      ]),
      setError,
      ['email', 'message'] as const,
    );
    expect(applied).toBe(true);
    expect(setError.mock.calls).toEqual([
      ['email', { type: 'server', message: 'Enter a valid email.' }, { shouldFocus: true }],
      ['message', { type: 'server', message: 'Too short.' }, { shouldFocus: false }],
    ]);
  });

  it('leaves other failures to the caller', () => {
    const setError = vi.fn();
    expect(applyApiFieldErrors(new ApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'x' }), setError, ['email'])).toBe(false);
    expect(applyApiFieldErrors(validation([{ field: 'other', message: 'x' }]), setError, ['email'])).toBe(false);
    expect(applyApiFieldErrors(new Error('plain'), setError, ['email'])).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});

describe('display labels', () => {
  it('has a non-empty label for every status, project type and technology category', () => {
    for (const labels of [PROJECT_STATUS_LABELS, PROJECT_TYPE_LABELS, TECHNOLOGY_CATEGORY_LABELS]) {
      for (const label of Object.values(labels)) expect(label.trim()).not.toBe('');
    }
    expect(Object.keys(TECHNOLOGY_CATEGORY_LABELS).sort()).toEqual([...TECHNOLOGY_CATEGORIES].sort());
    expect(Object.keys(PROJECT_STATUS_LABELS)).toHaveLength(6);
  });
});

describe('useOnlineStatus', () => {
  const setOnline = (online: boolean) => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => online });
    act(() => {
      window.dispatchEvent(new Event(online ? 'online' : 'offline'));
    });
  };
  afterEach(() => setOnline(true));

  it('follows the browser online and offline events', () => {
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current).toBe(true);
    setOnline(false);
    expect(result.current).toBe(false);
    setOnline(true);
    expect(result.current).toBe(true);
  });
});
