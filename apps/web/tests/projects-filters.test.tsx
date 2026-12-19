import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROJECT_SUMMARY, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const filters = () => screen.getByRole('group', { name: 'Filter by category' });
const catalogue = () => screen.getByRole('region', { name: 'Project catalogue' });

/** /projects replies with one project per category, honouring ?category. */
function stubCatalogue() {
  const requested: (string | null)[] = [];
  const fetchSpy = stubApi({
    '/projects': (url) => {
      const category = url.searchParams.get('category');
      requested.push(category);
      const all = [
        { ...PROJECT_SUMMARY, id: 'a', slug: 'a', title: 'Web thing', category: { name: 'Software Engineering', slug: 'software-engineering' } },
        { ...PROJECT_SUMMARY, id: 'b', slug: 'b', title: 'Network thing', category: { name: 'Networking', slug: 'networking' } },
      ];
      return { status: 200, data: { items: all.filter((p) => !category || p.category.slug === category) } };
    },
  });
  return { requested, fetchSpy };
}

describe('project category filters', () => {
  it('shows categories from the API with All selected by default', async () => {
    stubCatalogue();
    renderRoute('/projects');
    await within(catalogue()).findByRole('heading', { name: 'Web thing' });
    const buttons = within(await screen.findByRole('group', { name: 'Filter by category' })).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['All', 'Software Engineering', 'Networking']);
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
  });

  it('filters through the API and records the category in the URL', async () => {
    const { requested } = stubCatalogue();
    const { router } = renderRoute('/projects');
    fireEvent.click(within(await screen.findByRole('group', { name: 'Filter by category' })).getByRole('button', { name: 'Networking' }));
    expect(await within(catalogue()).findByRole('heading', { name: 'Network thing' })).toBeTruthy();
    expect(within(catalogue()).queryByRole('heading', { name: 'Web thing' })).toBeNull();
    expect(router.state.location.search).toBe('?category=networking');
    expect(requested).toContain('networking');
    expect(within(filters()).getByRole('button', { name: 'Networking' }).getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(within(filters()).getByRole('button', { name: 'All' }));
    expect(await within(catalogue()).findByRole('heading', { name: 'Web thing' })).toBeTruthy();
    expect(router.state.location.search).toBe('');
  });

  it('restores the filter from the URL on load', async () => {
    const { requested } = stubCatalogue();
    renderRoute('/projects?category=networking');
    expect(await within(catalogue()).findByRole('heading', { name: 'Network thing' })).toBeTruthy();
    expect(requested).toEqual(['networking']);
    expect(
      within(await screen.findByRole('group', { name: 'Filter by category' }))
        .getByRole('button', { name: 'Networking' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('explains an empty filter result and can show every project', async () => {
    stubCatalogue();
    const { router } = renderRoute('/projects?category=unused');
    expect(await within(catalogue()).findByText('No matching projects')).toBeTruthy();
    fireEvent.click(within(catalogue()).getByRole('button', { name: 'Show all projects' }));
    expect(await within(catalogue()).findByRole('heading', { name: 'Web thing' })).toBeTruthy();
    expect(router.state.location.search).toBe('');
  });

  it('still lists projects when categories cannot be loaded', async () => {
    stubApi({ '/project-categories': { status: 500 } });
    renderRoute('/projects');
    expect(await within(catalogue()).findByRole('heading', { name: PROJECT_SUMMARY.title })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Filter by category' })).toBeNull();
  });
});
