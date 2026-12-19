import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/routes';
import { createFakeAuth, fakeSession } from './helpers/fake-auth';
import { PROFILE, stubApi } from './helpers/fetch-stub';

/** Admin pages render for a signed-in administrator; everything else for an anonymous visitor. */
function renderAt(path: string) {
  const asAdmin = path.startsWith('/admin') && path !== '/admin/login';
  stubApi();
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AppProviders authClient={createFakeAuth(asAdmin ? fakeSession() : null).client}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return router;
}

describe('routes', () => {
  it.each([
    ['/', PROFILE.fullName],
    ['/about', 'About'],
    ['/projects', 'Projects'],
    ['/projects/sample-project', 'Project not found'], // no such project in the stubbed API
    ['/experience', 'Experience'],
    ['/contact', 'Contact'],
    ['/admin/login', 'Administrator sign in'],
    ['/admin', 'Dashboard'],
    ['/admin/projects', 'Projects management'],
    ['/admin/projects/new', 'Create project'],
    ['/admin/projects/0b7c3f0e-1111-4c4c-9a9a-123456789abc/edit', 'Edit project'],
    ['/admin/messages', 'Contact inbox'],
  ])('%s renders %s', async (path, title) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeTruthy();
  });

  it.each(['/does-not-exist', '/projects/a/b', '/admin/unknown'])('%s renders the not-found page', async (path) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to home' }).getAttribute('href')).toBe('/');
  });

  it('redirects /login to /admin/login', async () => {
    const router = renderAt('/login');
    expect(await screen.findByRole('heading', { name: 'Administrator sign in' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/login');
  });
});
