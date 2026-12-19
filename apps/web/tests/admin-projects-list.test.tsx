import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const ID_1 = '0b7c3f0e-1111-4c4c-9a9a-123456789abc';
const row = (overrides: object) => ({
  id: ID_1,
  title: 'AutoDoc',
  slug: 'autodoc',
  shortDescription: 'Diagnostics',
  category: { id: 'c1', name: 'Mobile Development', slug: 'mobile-development' },
  status: 'PROTOTYPE',
  projectType: 'ACADEMIC',
  featured: true,
  published: true,
  displayOrder: 1,
  publishedAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-03-05T10:00:00.000Z',
  ...overrides,
});

const LIST = {
  items: [row({}), row({ id: 'id-2', title: 'RegiPay Draft', status: 'IN_PROGRESS', published: false, featured: false, category: null })],
};

describe('admin project list', () => {
  it('shows published and draft projects with status and visibility', async () => {
    stubApi({ '/admin/projects': { status: 200, data: LIST } });
    renderRoute('/admin/projects', { session: fakeSession() });
    const published = (await screen.findByRole('rowheader', { name: /AutoDoc/ })).closest('tr')!;
    expect(within(published).getByText('Prototype')).toBeTruthy();
    expect(within(published).getByText('Published')).toBeTruthy();
    expect(published.textContent).toContain('Mobile Development, featured');
    expect(published.textContent).toContain('Mar 5, 2026');
    const draft = screen.getByRole('rowheader', { name: /RegiPay Draft/ }).closest('tr')!;
    expect(within(draft).getByText('In progress')).toBeTruthy();
    expect(within(draft).getByText('Draft')).toBeTruthy();
    expect(draft.textContent).toContain('No category');
  });

  it('opens the editor from a row and the creator from New project', async () => {
    stubApi({ '/admin/projects': { status: 200, data: LIST } });
    const { router } = renderRoute('/admin/projects', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('link', { name: 'Edit AutoDoc' }));
    expect(router.state.location.pathname).toBe(`/admin/projects/${ID_1}/edit`);
    await router.navigate('/admin/projects');
    fireEvent.click(await screen.findByRole('link', { name: 'New project' }));
    expect(router.state.location.pathname).toBe('/admin/projects/new');
  });

  it('pages through long lists', async () => {
    stubApi({
      '/admin/projects': (url) =>
        url.searchParams.get('cursor') === 'next'
          ? { status: 200, data: { items: [row({ id: 'id-3', title: 'Third' })] } }
          : { status: 200, data: { ...LIST, nextCursor: 'next' } },
    });
    renderRoute('/admin/projects', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Load more projects' }));
    expect(await screen.findByRole('rowheader', { name: /Third/ })).toBeTruthy();
  });

  it('shows empty and error states', async () => {
    stubApi({ '/admin/projects': [{ status: 500 }, { status: 200, data: { items: [] } }] });
    renderRoute('/admin/projects', { session: fakeSession() });
    expect((await screen.findByRole('alert')).textContent).toContain('Projects could not be loaded');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No projects yet')).toBeTruthy();
  });
});
