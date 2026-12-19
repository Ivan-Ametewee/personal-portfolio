import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

function fillRequired() {
  type('Title', 'RegiPay');
  type('Short description', 'Event payments.');
  type('Overview', 'Registration with payments.');
}

const posts = (spy: ReturnType<typeof stubApi>) =>
  spy.mock.calls.filter(([url, init]) => String(url).endsWith('/api/v1/admin/projects') && init?.method === 'POST');
const listFetches = (spy: ReturnType<typeof stubApi>) =>
  spy.mock.calls.filter(([url, init]) => new URL(String(url)).pathname === '/api/v1/admin/projects' && (init?.method ?? 'GET') === 'GET');

describe('create project', () => {
  it('creates the project, returns to the refreshed list and confirms', async () => {
    const created = { id: 'new-id', title: 'RegiPay', published: false };
    const spy = stubApi({
      '/admin/projects': (_url, init) => (init?.method === 'POST' ? { status: 201, data: created } : { status: 200, data: { items: [] } }),
    });
    const { router } = renderRoute('/admin/projects', { session: fakeSession() });
    await screen.findByText('No projects yet');
    const before = listFetches(spy).length;

    await router.navigate('/admin/projects/new');
    await screen.findByRole('heading', { level: 1, name: 'Create project' });
    fillRequired();
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }));

    expect(await screen.findByRole('status')).toHaveProperty('textContent', 'Created “RegiPay” as a draft.');
    expect(router.state.location.pathname).toBe('/admin/projects');
    const body = JSON.parse(String(posts(spy)[0]![1]!.body));
    expect(body).toMatchObject({ title: 'RegiPay', slug: 'regipay', shortDescription: 'Event payments.', published: false, categoryId: null });
    await waitFor(() => expect(listFetches(spy).length).toBeGreaterThan(before));
  });

  it('shows a duplicate slug error on the slug field and stays on the form', async () => {
    const spy = stubApi({
      '/admin/projects': {
        status: 409,
        body: { success: false, error: { code: 'CONFLICT', message: 'A project with this slug already exists.', requestId: 'r' } },
      },
    });
    const { router } = renderRoute('/admin/projects/new', { session: fakeSession() });
    await screen.findByRole('heading', { level: 1, name: 'Create project' });
    fillRequired();
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }));
    expect(await screen.findByText('A project with this slug already exists.')).toBeTruthy();
    expect(screen.getByLabelText('Slug').getAttribute('aria-invalid')).toBe('true');
    expect(router.state.location.pathname).toBe('/admin/projects/new');
    expect(posts(spy)).toHaveLength(1);
  });

  it('disables the button while saving', async () => {
    let release!: () => void;
    const spy = stubApi();
    spy.mockImplementation(async (input, init) => {
      const path = new URL(String(input)).pathname;
      if (path === '/api/v1/admin/projects' && init?.method === 'POST') {
        await new Promise<void>((resolve) => (release = resolve));
        return new Response(JSON.stringify({ success: true, data: { id: 'x', title: 'RegiPay', published: true } }), { status: 201 });
      }
      if (path === '/api/v1/admin/me')
        return new Response(JSON.stringify({ success: true, data: { id: 'a', email: 'admin@example.com', role: 'ADMIN', active: true } }), {
          status: 200,
        });
      return new Response(JSON.stringify({ success: true, data: { items: [] } }), { status: 200 });
    });
    renderRoute('/admin/projects/new', { session: fakeSession() });
    await screen.findByRole('heading', { level: 1, name: 'Create project' });
    fillRequired();
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }));
    const saving = await screen.findByRole('button', { name: 'Saving…' });
    expect((saving as HTMLButtonElement).disabled).toBe(true);
    release();
    expect(await screen.findByText('Created “RegiPay” and published it.')).toBeTruthy();
  });
});
