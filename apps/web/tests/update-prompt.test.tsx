import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RegisterSWOptions } from 'vite-plugin-pwa/types';
import { UpdatePrompt } from '@/components/shared/UpdatePrompt';

const state = vi.hoisted(() => ({ needRefresh: false, update: vi.fn(), options: undefined as RegisterSWOptions | undefined }));

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: (options?: RegisterSWOptions) => {
    state.options = options;
    return { needRefresh: useState(state.needRefresh), offlineReady: useState(false), updateServiceWorker: state.update };
  },
}));

beforeEach(() => {
  state.needRefresh = false;
  state.update.mockReset().mockResolvedValue(undefined);
});
afterEach(() => vi.useRealTimers());

describe('update prompt', () => {
  it('stays hidden while the running version is current', () => {
    render(<UpdatePrompt />);
    expect(screen.queryByRole('region', { name: 'Update available' })).toBeNull();
  });

  it('offers a new version and activates it only when the visitor reloads', () => {
    state.needRefresh = true;
    render(<UpdatePrompt />);
    const prompt = screen.getByRole('region', { name: 'Update available' });
    expect(prompt.textContent).toContain('A new version of this site is available.');
    expect(state.update).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(state.update).toHaveBeenCalledWith(true);
  });

  it('can be dismissed without updating', () => {
    state.needRefresh = true;
    render(<UpdatePrompt />);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('region', { name: 'Update available' })).toBeNull();
    expect(state.update).not.toHaveBeenCalled();
  });

  it('checks for new versions hourly while online', () => {
    vi.useFakeTimers();
    render(<UpdatePrompt />);
    const registration = { update: vi.fn().mockResolvedValue(undefined) } as unknown as ServiceWorkerRegistration;
    state.options!.onRegisteredSW!('/sw.js', registration);
    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(registration.update).toHaveBeenCalledTimes(1);
  });
});
