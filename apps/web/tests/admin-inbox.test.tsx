import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const message = (o: object) => ({
  id: 'm-1',
  fullName: 'Ama Mensah',
  email: 'ama@example.com',
  subject: 'Internship opportunity',
  message: 'Hello,\nAre you available?',
  status: 'UNREAD',
  source: 'contact-page',
  createdAt: '2026-12-01T10:30:00.000Z',
  updatedAt: '2026-12-01T10:30:00.000Z',
  ...o,
});
const MESSAGES = [message({}), message({ id: 'm-2', fullName: 'Kofi Boateng', subject: 'Project question', status: 'REPLIED' })];

/** Serves the list filtered by the status query, recording each request's query. */
function stubInbox(pages?: Record<string, { items: object[]; nextCursor?: string }>) {
  const queries: string[] = [];
  stubApi({
    '/admin/contact-messages': (url) => {
      queries.push(url.search);
      if (pages) return { status: 200, data: pages[url.searchParams.get('cursor') ?? 'first'] };
      const status = url.searchParams.get('status');
      return { status: 200, data: { items: MESSAGES.filter((m) => !status || m.status === status) } };
    },
    '/admin/contact-messages/m-1': { status: 200, data: MESSAGES[0] },
  });
  return queries;
}

describe('admin contact inbox', () => {
  it('lists messages newest first and marks unread ones', async () => {
    stubInbox();
    renderRoute('/admin/messages', { session: fakeSession() });
    const unread = (await screen.findByRole('link', { name: 'Internship opportunity' })).closest('li')!;
    expect(within(unread).getByText('Unread')).toBeTruthy();
    expect(unread.textContent).toContain('Ama Mensah');
    expect(unread.textContent).toContain('Dec 1, 2026');
    const replied = screen.getByRole('link', { name: 'Project question' }).closest('li')!;
    expect(within(replied).getByText('Replied')).toBeTruthy();
  });

  it('filters by status through the URL', async () => {
    const queries = stubInbox();
    const { router } = renderRoute('/admin/messages', { session: fakeSession() });
    const filters = await screen.findByRole('navigation', { name: 'Filter by status' });
    expect(within(filters).getByRole('link', { name: 'All' }).getAttribute('aria-current')).toBe('page');
    fireEvent.click(within(filters).getByRole('link', { name: 'Replied' }));
    expect(await screen.findByRole('link', { name: 'Replied', current: 'page' })).toBeTruthy();
    expect(router.state.location.search).toBe('?status=REPLIED');
    expect(await screen.findByRole('link', { name: 'Project question' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Internship opportunity' })).toBeNull();
    expect(queries.at(-1)).toContain('status=REPLIED');

    fireEvent.click(within(filters).getByRole('link', { name: 'Spam' }));
    expect(await screen.findByText('No spam messages')).toBeTruthy();
  });

  it('ignores an unknown status in the URL', async () => {
    const queries = stubInbox();
    renderRoute('/admin/messages?status=bogus', { session: fakeSession() });
    expect(await screen.findByRole('link', { name: 'Internship opportunity' })).toBeTruthy();
    expect(queries[0]).not.toContain('status=');
  });

  it('loads more messages with the cursor', async () => {
    const queries = stubInbox({
      first: { items: [MESSAGES[0]!], nextCursor: 'c1' },
      c1: { items: [MESSAGES[1]!] },
    });
    renderRoute('/admin/messages', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Load more messages' }));
    expect(await screen.findByRole('link', { name: 'Project question' })).toBeTruthy();
    expect(queries.at(-1)).toContain('cursor=c1');
    expect(screen.queryByRole('button', { name: 'Load more messages' })).toBeNull();
  });

  it('opens the full message', async () => {
    stubInbox();
    const { router } = renderRoute('/admin/messages', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('link', { name: 'Internship opportunity' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Internship opportunity' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/messages/m-1');
    const article = screen.getByRole('article');
    expect(article.textContent).toContain('Hello,\nAre you available?');
    expect(within(article).getByRole('link', { name: 'ama@example.com' }).getAttribute('href')).toBe('mailto:ama%40example.com');
    expect(article.textContent).toContain('contact-page');
  });

  it('reports a message that does not exist', async () => {
    stubApi({
      '/admin/contact-messages/missing': {
        status: 404,
        body: { success: false, error: { code: 'NOT_FOUND', message: 'Contact message not found.', requestId: 'r' } },
      },
    });
    renderRoute('/admin/messages/missing', { session: fakeSession() });
    expect(await screen.findByText('This message does not exist')).toBeTruthy();
  });
});
