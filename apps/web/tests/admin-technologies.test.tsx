import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const tech = (o: object) => ({
  id: 't-1',
  name: 'TypeScript',
  slug: 'typescript',
  category: 'PROGRAMMING_LANGUAGE',
  iconUrl: null,
  websiteUrl: null,
  projectCount: 2,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...o,
});
const TECHS = [tech({}), tech({ id: 't-2', name: 'Grafana', slug: 'grafana', category: 'MONITORING', projectCount: 0 })];

function stubBackend(postReply?: object) {
  let items = [...TECHS];
  const writes: { method: string; path: string; body?: unknown }[] = [];
  stubApi({
    '/admin/technologies': (_url, init) => {
      if (init?.method === 'POST') {
        const body = JSON.parse(String(init.body));
        writes.push({ method: 'POST', path: 'list', body });
        if (postReply) return postReply as never;
        const created = tech({ ...body, id: 't-new', projectCount: 0 });
        items = [...items, created];
        return { status: 201, data: created };
      }
      return { status: 200, data: { items } };
    },
    '/admin/technologies/t-1': (_url, init) => {
      const body = JSON.parse(String(init?.body));
      writes.push({ method: 'PATCH', path: 't-1', body });
      items = items.map((item) => (item.id === 't-1' ? { ...item, ...body } : item));
      return { status: 200, data: items[0] };
    },
    '/admin/technologies/t-2': () => {
      writes.push({ method: 'DELETE', path: 't-2' });
      items = items.filter((item) => item.id !== 't-2');
      return { status: 204, body: null };
    },
  });
  return writes;
}

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('admin technology management', () => {
  it('lists technologies with category and usage, offering delete only when unused', async () => {
    stubBackend();
    renderRoute('/admin/technologies', { session: fakeSession() });
    const used = (await screen.findByRole('heading', { level: 2, name: 'TypeScript' })).closest('li')!;
    expect(used.textContent).toContain('Languages, Used by 2 projects');
    expect(within(used).queryByRole('button', { name: /Delete/ })).toBeNull();
    const unused = screen.getByRole('heading', { level: 2, name: 'Grafana' }).closest('li')!;
    expect(unused.textContent).toContain('Not used by any project');
    expect(within(unused).getByRole('button', { name: 'Delete Grafana' })).toBeTruthy();
  });

  it('fills the slug from the name and blocks duplicates before saving', async () => {
    const writes = stubBackend();
    renderRoute('/admin/technologies', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Add technology' }));
    const form = screen.getByRole('region', { name: 'New technology' });
    type('Name', 'typescript');
    expect((screen.getByLabelText('Slug') as HTMLInputElement).value).toBe('typescript');
    fireEvent.click(within(form).getByRole('button', { name: 'Add technology' }));
    expect(await screen.findByText('A technology with this name already exists.')).toBeTruthy();
    expect(screen.getByText('A technology with this slug already exists.')).toBeTruthy();
    expect(writes).toHaveLength(0);

    type('Name', 'Node.js');
    expect((screen.getByLabelText('Slug') as HTMLInputElement).value).toBe('node-js');
    fireEvent.change(within(form).getByLabelText('Category'), { target: { value: 'BACKEND' } });
    type('Website URL (optional)', 'not a url');
    fireEvent.click(within(form).getByRole('button', { name: 'Add technology' }));
    await waitFor(() => expect(screen.getByLabelText('Website URL (optional)').getAttribute('aria-invalid')).toBe('true'));
    type('Website URL (optional)', 'https://nodejs.org');
    fireEvent.click(within(form).getByRole('button', { name: 'Add technology' }));
    expect((await screen.findByRole('status')).textContent).toBe('Added “Node.js”.');
    expect(writes[0]!.body).toEqual({ name: 'Node.js', slug: 'node-js', category: 'BACKEND', iconUrl: null, websiteUrl: 'https://nodejs.org' });
  });

  it('shows a server conflict on the name field', async () => {
    stubBackend({
      status: 409,
      body: { success: false, error: { code: 'CONFLICT', message: 'A technology with this name or slug already exists.', requestId: 'r' } },
    });
    renderRoute('/admin/technologies', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Add technology' }));
    type('Name', 'Docker');
    fireEvent.click(within(screen.getByRole('region', { name: 'New technology' })).getByRole('button', { name: 'Add technology' }));
    expect(await screen.findByText('A technology with this name or slug already exists.')).toBeTruthy();
  });

  it('edits a technology without flagging its own name as a duplicate', async () => {
    const writes = stubBackend();
    renderRoute('/admin/technologies', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Edit TypeScript' }));
    const form = screen.getByRole('region', { name: 'Edit TypeScript' });
    expect((within(form).getByLabelText('Slug') as HTMLInputElement).value).toBe('typescript');
    type('Name', 'TypeScript 5');
    expect((within(form).getByLabelText('Slug') as HTMLInputElement).value).toBe('typescript');
    fireEvent.click(within(form).getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toBe('Saved “TypeScript 5”.');
    expect(writes[0]).toMatchObject({ method: 'PATCH', body: { name: 'TypeScript 5', slug: 'typescript' } });
  });

  it('deletes an unused technology after confirmation', async () => {
    const writes = stubBackend();
    renderRoute('/admin/technologies', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Grafana' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Confirm deleting Grafana' })).getByRole('button', { name: 'Delete' }));
    expect((await screen.findByRole('status')).textContent).toBe('Deleted “Grafana”.');
    expect(writes).toEqual([{ method: 'DELETE', path: 't-2' }]);
    await waitFor(() => expect(screen.queryByRole('heading', { level: 2, name: 'Grafana' })).toBeNull());
  });
});
