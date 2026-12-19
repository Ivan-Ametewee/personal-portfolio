import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ADMIN_EMAIL, fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const adminNav = () => screen.getAllByRole('navigation', { name: 'Admin' })[0]!;

describe('admin layout', () => {
  it('wraps admin pages in its own shell, separate from the public layout', async () => {
    stubApi();
    renderRoute('/admin', { session: fakeSession() });
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull();
    expect(screen.queryByRole('contentinfo')).toBeNull();
    expect(screen.getByText(ADMIN_EMAIL)).toBeTruthy();
    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toBeTruthy();
  });

  it('marks only the current section in the navigation', async () => {
    stubApi();
    renderRoute('/admin/projects/new', { session: fakeSession() });
    await screen.findByRole('heading', { level: 1, name: 'Create project' });
    const current = within(adminNav())
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.textContent)).toEqual(['Projects']);
  });

  it('opens and closes the mobile menu and closes it after navigating', async () => {
    stubApi();
    const { router } = renderRoute('/admin', { session: fakeSession() });
    const button = await screen.findByRole('button', { name: 'Open menu' });
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!;
    expect(panel.hidden).toBe(true);
    fireEvent.click(button);
    expect(panel.hidden).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(within(panel).getByRole('link', { name: 'Messages' }));
    expect(router.state.location.pathname).toBe('/admin/messages');
    expect(await screen.findByRole('heading', { level: 1, name: 'Messages' })).toBeTruthy();
    expect(panel.hidden).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open menu' }));
  });

  it('signs out and returns to the login page', async () => {
    stubApi();
    const { router, auth } = renderRoute('/admin', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Administrator sign in' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/login');
    expect(auth.client.signOut).toHaveBeenCalled();
  });

  it('still redirects visitors without a session to the login page', async () => {
    stubApi();
    const { router } = renderRoute('/admin/projects');
    expect(await screen.findByRole('heading', { name: 'Administrator sign in' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/login');
    expect(screen.queryByRole('navigation', { name: 'Admin' })).toBeNull();
  });
});
