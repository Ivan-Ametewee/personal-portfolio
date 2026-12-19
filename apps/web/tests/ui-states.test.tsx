import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from '@/components/shared/EmptyState';
import { describeError, ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ApiError, networkError } from '@/lib/api/api-error';

describe('LoadingState', () => {
  it('announces a status with a default or custom label', () => {
    const { rerender } = render(<LoadingState />);
    expect(screen.getByRole('status').textContent).toBe('Loading…');
    rerender(<LoadingState label="Loading projects…" />);
    expect(screen.getByRole('status').textContent).toBe('Loading projects…');
  });
});

describe('ErrorState', () => {
  it('shows an alert with a safe message, the request reference and a retry action', () => {
    const onRetry = vi.fn();
    const error = new ApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'stack trace here', requestId: 'req-42' });
    render(<ErrorState title="Projects could not be loaded" error={error} onRetry={onRetry} />);
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Projects could not be loaded');
    expect(alert.textContent).toContain('The server had a problem. Please try again shortly.');
    expect(alert.textContent).toContain('Reference: req-42');
    expect(alert.textContent).not.toContain('stack trace');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('omits the retry button when there is nothing to retry', () => {
    render(<ErrorState />);
    expect(screen.getByRole('alert').textContent).toBe('This content could not be loaded');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    [networkError(), 'Check your internet connection and try again.'],
    [new ApiError({ status: 503, code: 'DATABASE_ERROR', message: 'x' }), 'The server had a problem. Please try again shortly.'],
    [new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Project not found.' }), 'This content could not be found.'],
    [
      new ApiError({ status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests. Try again later.' }),
      'Too many requests. Try again later.',
    ],
    [new Error('internal detail'), 'Something unexpected happened. Please try again.'],
  ])('describes %s', (error, message) => {
    expect(describeError(error)).toBe(message);
  });
});

describe('EmptyState', () => {
  it('shows a title, description and optional action, without alerting', () => {
    render(<EmptyState title="No projects found" description="Try a different search." action={<button type="button">Clear filters</button>} />);
    expect(screen.getByText('No projects found')).toBeTruthy();
    expect(screen.getByText('Try a different search.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });
});
