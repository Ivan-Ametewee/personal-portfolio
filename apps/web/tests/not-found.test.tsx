import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

describe('not-found page', () => {
  it('shows for unknown routes inside the public layout and leads back home', async () => {
    stubApi();
    const { router } = renderRoute('/no/such/page');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeTruthy();
    expect(screen.getByText('Error 404')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: /main/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse projects' }).getAttribute('href')).toBe('/projects');
    fireEvent.click(screen.getByRole('link', { name: 'Back to home' }));
    expect(router.state.location.pathname).toBe('/');
  });

  it('offers the catalogue first and home second for unknown projects', async () => {
    stubApi();
    renderRoute('/projects/missing');
    await screen.findByRole('heading', { level: 1, name: 'Project not found' });
    expect(screen.getByRole('link', { name: 'Browse all projects' }).getAttribute('href')).toBe('/projects');
    expect(screen.getByRole('link', { name: 'Back to home' }).getAttribute('href')).toBe('/');
  });
});
