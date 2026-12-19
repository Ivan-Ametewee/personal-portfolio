import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROFILE, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const hero = () => screen.getByRole('region', { name: PROFILE.fullName });

describe('homepage hero', () => {
  it('presents the profile from the API with calls to action', async () => {
    stubApi();
    renderRoute('/');
    expect(await screen.findByRole('heading', { level: 1, name: PROFILE.fullName })).toBeTruthy();
    expect(within(hero()).getByText(PROFILE.headline)).toBeTruthy();
    expect(within(hero()).getByText('I build practical software.')).toBeTruthy();
    expect(within(hero()).queryByText(/Second paragraph/)).toBeNull();
    expect(within(hero()).getByText(PROFILE.location)).toBeTruthy();
    expect(within(hero()).getByRole('link', { name: 'View projects' }).getAttribute('href')).toBe('/projects');
    expect(within(hero()).getByRole('link', { name: 'Get in touch' }).getAttribute('href')).toBe('/contact');
  });

  it('follows its call-to-action links', async () => {
    stubApi();
    const { router } = renderRoute('/');
    fireEvent.click(await screen.findByRole('link', { name: 'Get in touch' }));
    expect(router.state.location.pathname).toBe('/contact');
  });

  it('renders without optional profile content', async () => {
    stubApi({ '/profile': { status: 200, data: { ...PROFILE, biography: null, location: null, email: null } } });
    renderRoute('/');
    await screen.findByRole('heading', { level: 1, name: PROFILE.fullName });
    expect(within(hero()).getByText(PROFILE.headline)).toBeTruthy();
    expect(within(hero()).queryByText(PROFILE.location)).toBeNull();
    expect(within(hero()).getAllByRole('link')).toHaveLength(2);
  });

  it('lists the roles of a pipe-separated headline', async () => {
    stubApi({ '/profile': { status: 200, data: { ...PROFILE, headline: 'Computer Engineer | Software Developer | Networking Enthusiast' } } });
    renderRoute('/');
    await screen.findByRole('heading', { level: 1, name: PROFILE.fullName });
    const roles = within(hero())
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(roles).toEqual(['Computer Engineer', 'Software Developer', 'Networking Enthusiast']);
  });

  it('shows an error with a retry when the profile cannot be loaded', async () => {
    stubApi({ '/profile': [{ status: 500 }, { status: 200 }] });
    renderRoute('/');
    expect((await screen.findByRole('alert')).textContent).toContain('The profile could not be loaded');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { level: 1, name: PROFILE.fullName })).toBeTruthy();
  });
});
