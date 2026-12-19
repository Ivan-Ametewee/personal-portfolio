import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROJECT_SUMMARY, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const section = () => screen.getByRole('region', { name: 'Featured projects' });

describe('homepage featured projects', () => {
  it('lists featured projects from the API with status, category and technologies', async () => {
    const fetchSpy = stubApi();
    renderRoute('/');
    const link = await within(section()).findByRole('link', { name: PROJECT_SUMMARY.title });
    expect(link.getAttribute('href')).toBe('/projects/diagnostics-dashboard');
    expect(fetchSpy.mock.calls.some(([url]) => String(url).endsWith('/api/v1/projects/featured'))).toBe(true);
    const card = link.closest('article')!;
    expect(within(card).getByText('Prototype')).toBeTruthy();
    expect(within(card).getByText('Software Engineering')).toBeTruthy();
    expect(card.textContent).toContain('TypeScript, React, Node.js, PostgreSQL');
    expect(card.textContent).toContain('and 1 more');
    expect(within(card).queryByRole('img')).toBeNull();
  });

  it('opens the project detail page from a card', async () => {
    stubApi();
    const { router } = renderRoute('/');
    fireEvent.click(await within(section()).findByRole('link', { name: PROJECT_SUMMARY.title }));
    expect(router.state.location.pathname).toBe('/projects/diagnostics-dashboard');
  });

  it('shows the cover image with its alt text when there is one', async () => {
    stubApi({
      '/projects/featured': {
        status: 200,
        data: { items: [{ ...PROJECT_SUMMARY, coverImage: { url: 'https://cdn.test/a.webp', altText: 'Dashboard screenshot' } }] },
      },
    });
    renderRoute('/');
    const img = await within(section()).findByRole('img', { name: 'Dashboard screenshot' });
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('shows an empty state that points to the catalogue', async () => {
    stubApi({ '/projects/featured': { status: 200, data: { items: [] } } });
    renderRoute('/');
    expect(await within(section()).findByText('No featured projects yet')).toBeTruthy();
    expect(within(section()).getByRole('link', { name: 'Browse projects' }).getAttribute('href')).toBe('/projects');
  });

  it('shows an error with a retry', async () => {
    stubApi({ '/projects/featured': [{ status: 503 }, { status: 200 }] });
    renderRoute('/');
    expect((await within(section()).findByRole('alert')).textContent).toContain('Featured projects could not be loaded');
    fireEvent.click(within(section()).getByRole('button', { name: 'Try again' }));
    expect(await within(section()).findByRole('link', { name: PROJECT_SUMMARY.title })).toBeTruthy();
  });
});
