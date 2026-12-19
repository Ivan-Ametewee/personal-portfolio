import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/routes';
import { createFakeAuth } from './helpers/fake-auth';
import { PROFILE, stubApi } from './helpers/fetch-stub';

function renderAt(path: string) {
  stubApi();
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AppProviders authClient={createFakeAuth().client}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return router;
}

const header = () => screen.getByRole('banner');
const menuButton = () => within(header()).getByRole('button', { name: /menu/i });

describe('public layout', () => {
  it('has one main landmark with a working skip link', async () => {
    renderAt('/about');
    await screen.findByRole('heading', { name: 'About' });
    expect(screen.getAllByRole('main')).toHaveLength(1);
    const skip = screen.getByRole('link', { name: 'Skip to main content' });
    expect(document.querySelector(skip.getAttribute('href')!)).toBe(screen.getByRole('main'));
  });

  it('links the brand home and marks the current page in the navigation', async () => {
    renderAt('/projects');
    await screen.findByRole('heading', { name: 'Projects' });
    expect(within(header()).getByRole('link', { name: 'Ivan Seyram Ametewee' }).getAttribute('href')).toBe('/');
    const nav = within(header()).getAllByRole('navigation', { name: 'Main' })[0]!;
    expect(within(nav).getByRole('link', { name: 'Projects' }).getAttribute('aria-current')).toBe('page');
    expect(within(nav).getByRole('link', { name: 'About' }).getAttribute('aria-current')).toBeNull();
  });

  it.each(['/', '/about', '/projects/some-project', '/contact', '/missing-page'])('shares the footer on %s', async (path) => {
    renderAt(path);
    const footer = await screen.findByRole('contentinfo');
    expect(within(footer).getByText(/Ivan Seyram Ametewee/)).toBeTruthy();
    expect(within(footer).getByRole('navigation', { name: 'Footer' })).toBeTruthy();
  });

  it('keeps the public chrome off the admin sign-in page', async () => {
    renderAt('/admin/login');
    await screen.findByRole('heading', { name: 'Administrator sign in' });
    expect(screen.queryByRole('banner')).toBeNull();
    expect(screen.queryByRole('contentinfo')).toBeNull();
  });
});

describe('mobile navigation', () => {
  it('opens and closes with the menu button', async () => {
    renderAt('/');
    await screen.findByRole('heading', { name: PROFILE.fullName });
    const button = menuButton();
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(panel.hidden).toBe(true);

    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Close menu');
    expect(panel.hidden).toBe(false);
    expect(
      within(panel)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['About', 'Projects', 'Experience', 'Contact']);

    fireEvent.click(button);
    expect(panel.hidden).toBe(true);
  });

  it('closes on Escape and returns focus to the menu button', async () => {
    renderAt('/');
    await screen.findByRole('heading', { name: PROFILE.fullName });
    fireEvent.click(menuButton());
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(menuButton().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menuButton());
  });

  it('closes after choosing a page', async () => {
    const router = renderAt('/');
    await screen.findByRole('heading', { name: PROFILE.fullName });
    fireEvent.click(menuButton());
    const panel = document.getElementById(menuButton().getAttribute('aria-controls')!)!;
    fireEvent.click(within(panel).getByRole('link', { name: 'Contact' }));
    expect(await screen.findByRole('heading', { name: 'Contact' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/contact');
    expect(menuButton().getAttribute('aria-expanded')).toBe('false');
  });
});
