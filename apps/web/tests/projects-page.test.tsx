import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROJECT_SUMMARY, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const project = (n: number, extra: object = {}) => ({ ...PROJECT_SUMMARY, id: `p-${n}`, slug: `project-${n}`, title: `Project ${n}`, ...extra });
const catalogue = () => screen.getByRole('region', { name: 'Project catalogue' });

describe('projects page', () => {
  it('lists published projects from /projects with accurate status', async () => {
    const fetchSpy = stubApi({
      '/projects': { status: 200, data: { items: [project(1, { status: 'IN_PROGRESS' }), project(2, { status: 'ARCHIVED' })] } },
    });
    renderRoute('/projects');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Projects');
    const first = await within(catalogue()).findByRole('heading', { level: 2, name: 'Project 1' });
    expect(within(first.closest('article')!).getByText('In progress')).toBeTruthy();
    const second = within(catalogue()).getByRole('heading', { level: 2, name: 'Project 2' });
    expect(within(second.closest('article')!).getByText('Archived')).toBeTruthy();
    const url = new URL(String(fetchSpy.mock.calls.find(([u]) => new URL(String(u)).pathname === '/api/v1/projects')![0]));
    expect(url.searchParams.get('limit')).toBe('12');
    expect(url.searchParams.has('cursor')).toBe(false);
    expect(within(catalogue()).queryByRole('button', { name: 'Load more projects' })).toBeNull();
  });

  it('loads more projects with the next cursor', async () => {
    const cursors: (string | null)[] = [];
    stubApi({
      '/projects': (url) => {
        const cursor = url.searchParams.get('cursor');
        cursors.push(cursor);
        return cursor === 'c2'
          ? { status: 200, data: { items: [project(3)] } }
          : { status: 200, data: { items: [project(1), project(2)], nextCursor: 'c2' } };
      },
    });
    renderRoute('/projects');
    fireEvent.click(await within(catalogue()).findByRole('button', { name: 'Load more projects' }));
    expect(await within(catalogue()).findByRole('heading', { name: 'Project 3' })).toBeTruthy();
    expect(within(catalogue()).getAllByRole('article')).toHaveLength(3);
    expect(cursors).toEqual([null, 'c2']);
    expect(within(catalogue()).queryByRole('button', { name: 'Load more projects' })).toBeNull();
  });

  it('keeps loaded projects when loading more fails', async () => {
    stubApi({
      '/projects': (url) => (url.searchParams.get('cursor') ? { status: 503 } : { status: 200, data: { items: [project(1)], nextCursor: 'c2' } }),
    });
    renderRoute('/projects');
    fireEvent.click(await within(catalogue()).findByRole('button', { name: 'Load more projects' }));
    expect((await within(catalogue()).findByRole('alert')).textContent).toContain('More projects could not be loaded');
    expect(within(catalogue()).getByRole('heading', { name: 'Project 1' })).toBeTruthy();
  });

  it('shows error, retry and empty states', async () => {
    stubApi({ '/projects': [{ status: 500 }, { status: 200, data: { items: [] } }] });
    renderRoute('/projects');
    expect((await within(catalogue()).findByRole('alert')).textContent).toContain('Projects could not be loaded');
    fireEvent.click(within(catalogue()).getByRole('button', { name: 'Try again' }));
    expect(await within(catalogue()).findByText('No projects published yet')).toBeTruthy();
  });
});
