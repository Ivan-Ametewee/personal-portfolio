import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers';
import { createQueryClient } from '@/app/query-client';

describe('query client defaults', () => {
  const retry = createQueryClient().getDefaultOptions().queries?.retry as (n: number, e: unknown) => boolean;

  it('retries server and network failures up to twice', () => {
    expect(retry(0, { status: 503 })).toBe(true);
    expect(retry(1, new TypeError('Failed to fetch'))).toBe(true);
    expect(retry(2, { status: 503 })).toBe(false);
  });

  it('does not retry client errors', () => {
    expect(retry(0, { status: 404 })).toBe(false);
    expect(retry(0, { status: 401 })).toBe(false);
  });

  it('does not retry mutations', () => {
    expect(createQueryClient().getDefaultOptions().mutations?.retry).toBe(false);
  });
});

describe('AppProviders', () => {
  it('lets a mutation invalidate a query so it refetches', async () => {
    let count = 0;
    const fetchCount = vi.fn(async () => count);

    function Counter() {
      const queryClient = useQueryClient();
      const query = useQuery({ queryKey: ['count'], queryFn: fetchCount });
      const mutation = useMutation({
        mutationFn: async () => {
          count += 1;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['count'] }),
      });
      return (
        <button type="button" onClick={() => mutation.mutate()}>
          count {query.data ?? '…'}
        </button>
      );
    }

    render(
      <AppProviders>
        <Counter />
      </AppProviders>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'count 0' }));
    expect(await screen.findByRole('button', { name: 'count 1' })).toBeTruthy();
    expect(fetchCount).toHaveBeenCalledTimes(2);
  });
});
