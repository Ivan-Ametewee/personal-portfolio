import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROJECT_SUMMARY, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const catalogue = () => screen.getByRole('region', { name: 'Project catalogue' });
const searchBox = () => screen.getByRole('searchbox', { name: 'Search projects' }) as HTMLInputElement;

/** /projects with two projects; ?search does a case-insensitive title match like the API. */
function stubCatalogue() {
  const searches: (string | null)[] = [];
  stubApi({
    '/projects': (url) => {
      const search = url.searchParams.get('search');
      searches.push(search);
      const all = [
        { ...PROJECT_SUMMARY, id: 'a', slug: 'a', title: 'Fleet tracker' },
        { ...PROJECT_SUMMARY, id: 'b', slug: 'b', title: 'Budget app' },
      ];
      return { status: 200, data: { items: all.filter((p) => !search || p.title.toLowerCase().includes(search.toLowerCase())) } };
    },
  });
  return searches;
}

describe('project search', () => {
  it('searches through the API after typing and reflects the search in the URL', async () => {
    const searches = stubCatalogue();
    const { router } = renderRoute('/projects');
    await within(catalogue()).findByRole('heading', { name: 'Budget app' });
    fireEvent.change(searchBox(), { target: { value: '  fleet ' } });
    await waitFor(() => expect(router.state.location.search).toBe('?search=fleet'));
    // Fleet tracker is also in the unfiltered list, so wait for Budget app to leave first.
    await waitFor(() => expect(within(catalogue()).queryByRole('heading', { name: 'Budget app' })).toBeNull());
    expect(await within(catalogue()).findByRole('heading', { name: 'Fleet tracker' })).toBeTruthy();
    expect(searches).toEqual([null, 'fleet']);
    expect(searchBox().value).toBe('  fleet ');
  });

  it('applies the search immediately on Enter', async () => {
    stubCatalogue();
    const { router } = renderRoute('/projects');
    fireEvent.change(searchBox(), { target: { value: 'budget' } });
    fireEvent.submit(searchBox().form!);
    expect(router.state.location.search).toBe('?search=budget');
  });

  it('restores the search from the URL and clearing restores the full catalogue', async () => {
    const searches = stubCatalogue();
    const { router } = renderRoute('/projects?search=budget');
    expect(searchBox().value).toBe('budget');
    await within(catalogue()).findByRole('heading', { name: 'Budget app' });
    expect(within(catalogue()).queryByRole('heading', { name: 'Fleet tracker' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(searchBox().value).toBe('');
    expect(router.state.location.search).toBe('');
    expect(await within(catalogue()).findByRole('heading', { name: 'Fleet tracker' })).toBeTruthy();
    expect(searches).toEqual(['budget', null]);
  });

  it('combines with the category filter and resets with Show all projects', async () => {
    stubCatalogue();
    const { router } = renderRoute('/projects?category=networking&search=zzz');
    expect(await within(catalogue()).findByText('No matching projects')).toBeTruthy();
    fireEvent.click(within(catalogue()).getByRole('button', { name: 'Show all projects' }));
    expect(router.state.location.search).toBe('');
    await waitFor(() => expect(searchBox().value).toBe(''));
    expect(await within(catalogue()).findByRole('heading', { name: 'Budget app' })).toBeTruthy();
  });
});
