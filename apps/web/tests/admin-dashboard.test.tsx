import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const panel = (name: string) => screen.getByRole('region', { name });

describe('admin dashboard', () => {
  it('shows counts from /admin/dashboard', async () => {
    const spy = stubApi();
    renderRoute('/admin', { session: fakeSession() });
    await screen.findByRole('region', { name: 'Projects' });
    expect(panel('Projects').textContent).toContain('7');
    expect(panel('Projects').textContent).toContain('5 published, 2 drafts');
    expect(panel('Messages').textContent).toContain('3 unread');
    expect(panel('Experience').textContent).toContain('3 records');
    expect(panel('Education').textContent).toContain('1 record');
    const call = spy.mock.calls.find(([url]) => String(url).endsWith('/api/v1/admin/dashboard'))!;
    expect(new Headers(call[1]?.headers).get('Authorization')).toMatch(/^Bearer /);
  });

  it('calls out unread messages with a link to the inbox', async () => {
    stubApi();
    const { router } = renderRoute('/admin', { session: fakeSession() });
    const notice = await screen.findByText(/You have 3 unread messages/);
    fireEvent.click(within(notice).getByRole('link', { name: 'Open the inbox' }));
    expect(router.state.location.pathname).toBe('/admin/messages');
  });

  it('hides the notice when nothing is unread', async () => {
    stubApi({
      '/admin/dashboard': {
        status: 200,
        data: {
          projects: { total: 1, published: 1, drafts: 0 },
          contactMessages: { total: 2, unread: 0 },
          experienceRecords: 0,
          educationRecords: 0,
        },
      },
    });
    renderRoute('/admin', { session: fakeSession() });
    await screen.findByRole('region', { name: 'Projects' });
    expect(screen.queryByText(/unread message/)).toBeNull();
    expect(panel('Projects').textContent).toContain('1 published, 0 drafts');
  });

  it('shows an error with retry', async () => {
    stubApi({ '/admin/dashboard': [{ status: 500 }, { status: 200 }] });
    renderRoute('/admin', { session: fakeSession() });
    expect((await screen.findByRole('alert')).textContent).toContain('The summary could not be loaded');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Projects' })).toBeTruthy();
  });
});
