import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const MESSAGE = {
  id: 'm-1',
  fullName: 'Ama Mensah',
  email: 'ama@example.com',
  subject: 'Internship opportunity',
  message: 'Hello',
  status: 'UNREAD',
  source: null,
  createdAt: '2026-12-01T10:30:00.000Z',
  updatedAt: '2026-12-01T10:30:00.000Z',
};

/** In-memory message backend; `fail` makes every PATCH return a server error. */
function stubBackend({ fail = false } = {}) {
  let current = { ...MESSAGE };
  const patches: unknown[] = [];
  stubApi({
    '/admin/contact-messages': () => ({ status: 200, data: { items: [current] } }),
    '/admin/contact-messages/m-1': (_url, init) => {
      if (init?.method !== 'PATCH') return { status: 200, data: current };
      const body = JSON.parse(String(init.body));
      patches.push(body);
      if (fail) return { status: 500, body: { success: false, error: { code: 'INTERNAL_ERROR', message: 'Something went wrong.', requestId: 'r' } } };
      current = { ...current, ...body };
      return { status: 200, data: current };
    },
  });
  return patches;
}

const controls = async () => within(await screen.findByRole('group', { name: 'Message status' }));
const badge = () => within(screen.getByRole('article')).getByText(/^(Unread|Read|Replied|Archived)$/);

describe('message status controls', () => {
  it('offers the actions that change the current status', async () => {
    stubBackend();
    renderRoute('/admin/messages/m-1', { session: fakeSession() });
    expect((await controls()).getAllByRole('button').map((b) => b.textContent)).toEqual(['Mark as read', 'Mark as replied', 'Archive']);
  });

  it.each([
    ['Mark as read', 'READ', 'Read', 'Marked as read.'],
    ['Mark as replied', 'REPLIED', 'Replied', 'Marked as replied.'],
    ['Archive', 'ARCHIVED', 'Archived', 'Archived.'],
  ])('%s sends %s and updates the page', async (label, status, badgeText, notice) => {
    const patches = stubBackend();
    renderRoute('/admin/messages/m-1', { session: fakeSession() });
    fireEvent.click((await controls()).getByRole('button', { name: label }));
    expect((await screen.findByRole('status')).textContent).toBe(notice);
    expect(patches).toEqual([{ status }]);
    expect(badge().textContent).toBe(`Status: ${badgeText}`);
    expect((await controls()).queryByRole('button', { name: label })).toBeNull();
  });

  it('refreshes the inbox list after a change', async () => {
    stubBackend();
    renderRoute('/admin/messages', { session: fakeSession() });
    const row = (await screen.findByRole('link', { name: 'Internship opportunity' })).closest('li')!;
    expect(within(row).getByText('Unread')).toBeTruthy();
    fireEvent.click(within(row).getByRole('link', { name: 'Internship opportunity' }));
    fireEvent.click((await controls()).getByRole('button', { name: 'Mark as replied' }));
    await screen.findByRole('status');
    fireEvent.click(screen.getByRole('link', { name: 'Back to messages' }));
    await waitFor(() =>
      expect(within(screen.getByRole('link', { name: 'Internship opportunity' }).closest('li')!).getByText('Replied')).toBeTruthy(),
    );
  });

  it('keeps the status and explains when the change fails', async () => {
    stubBackend({ fail: true });
    renderRoute('/admin/messages/m-1', { session: fakeSession() });
    fireEvent.click((await controls()).getByRole('button', { name: 'Archive' }));
    expect((await screen.findByRole('alert')).textContent).toContain('The status was not changed.');
    expect(badge().textContent).toBe('Status: Unread');
  });
});
