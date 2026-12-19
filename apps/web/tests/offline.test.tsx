import { onlineManager, useMutation } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createQueryClient } from '@/app/query-client';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const WAIT = { timeout: 3000 };

function setOnline(online: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => online });
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
}

afterEach(() => setOnline(true));

const offlineBanner = () => screen.queryByText('You are offline.');

describe('offline behaviour', () => {
  it('shows an offline banner on public pages that says saved copies may be out of date', async () => {
    stubApi();
    renderRoute('/');
    await screen.findByRole('heading', { level: 1 }, WAIT);
    expect(offlineBanner()).toBeNull();
    setOnline(false);
    const banner = offlineBanner()!.closest('[aria-live="polite"]')!;
    expect(banner.textContent).toContain('may be out of date');
    expect(banner.textContent).toContain('Sending a message needs a connection');
    setOnline(true);
    expect(offlineBanner()).toBeNull();
  });

  it('tells administrators that changes cannot be saved while offline', async () => {
    stubApi();
    renderRoute('/admin', { session: fakeSession() });
    await screen.findByRole('heading', { level: 1 }, WAIT);
    setOnline(false);
    expect(offlineBanner()!.closest('[aria-live="polite"]')!.textContent).toContain('Changes cannot be saved');
  });

  it('explains when content has not been saved for offline reading', async () => {
    stubApi({
      '/projects': () => {
        throw new TypeError('Failed to fetch');
      },
    });
    setOnline(false);
    renderRoute('/projects');
    expect(
      await screen.findByText(/You are offline, and this content has not been saved for offline reading/, undefined, { timeout: 8000 }),
    ).toBeTruthy();
  }, 10000);

  it('disables the contact form offline and sends nothing', async () => {
    const spy = stubApi();
    renderRoute('/contact');
    const button = await screen.findByRole('button', { name: 'Send message' }, WAIT);
    setOnline(false);
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(screen.getByText(/Nothing is saved or sent while you are offline/)).toBeTruthy();
    fireEvent.submit(button.closest('form')!);
    expect(spy.mock.calls.some(([, init]) => (init as RequestInit | undefined)?.method === 'POST')).toBe(false);
    setOnline(true);
    expect(button.hasAttribute('disabled')).toBe(false);
  });
});

describe('query client network modes', () => {
  it('lets queries reach the service worker cache and never pauses mutations', () => {
    const defaults = createQueryClient().getDefaultOptions();
    expect(defaults.queries?.networkMode).toBe('offlineFirst');
    expect(defaults.mutations?.networkMode).toBe('always');
  });

  it('fails an offline mutation at once instead of holding it to send later', async () => {
    const client = createQueryClient();
    let calls = 0;
    function Probe() {
      const m = useMutation({
        mutationFn: () => {
          calls += 1;
          return Promise.reject(new TypeError('Failed to fetch'));
        },
      });
      return (
        <button onClick={() => m.mutate()}>
          {m.status}
          {m.isPaused ? ' paused' : ''}
        </button>
      );
    }
    onlineManager.setOnline(false);
    try {
      render(
        <QueryClientProvider client={client}>
          <Probe />
        </QueryClientProvider>,
      );
      fireEvent.click(screen.getByRole('button'));
      await waitFor(() => expect(screen.getByRole('button').textContent).toBe('error'));
      onlineManager.setOnline(true);
      await new Promise((r) => setTimeout(r, 50));
      expect(calls).toBe(1);
    } finally {
      onlineManager.setOnline(true);
    }
  });
});

describe('admin sign-in offline', () => {
  it('says signing in needs a connection and does not try', async () => {
    stubApi();
    renderRoute('/admin/login');
    const button = await screen.findByRole('button', { name: 'Sign in' }, WAIT);
    setOnline(false);
    expect(screen.getByText('You are offline. Signing in and managing content need a connection.')).toBeTruthy();
    expect(button.hasAttribute('disabled')).toBe(true);
    setOnline(true);
    expect(button.hasAttribute('disabled')).toBe(false);
  });
});
