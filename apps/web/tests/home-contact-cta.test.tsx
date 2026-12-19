import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { contactMethods } from '@/features/profile/contact-methods';
import { safeHref } from '@/lib/safe-href';
import { PROFILE, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const section = () => screen.getByRole('region', { name: 'Get in touch' });

describe('homepage contact call to action', () => {
  it('links to the contact page', async () => {
    stubApi();
    const { router } = renderRoute('/');
    fireEvent.click(await within(section()).findByRole('link', { name: 'Send a message' }));
    expect(router.state.location.pathname).toBe('/contact');
  });

  it('shows the public contact methods from the profile and hides missing ones', async () => {
    stubApi();
    renderRoute('/');
    const email = await within(section()).findByRole('link', { name: 'ada@example.com' });
    expect(email.getAttribute('href')).toBe('mailto:ada@example.com');
    expect(within(section()).getByRole('link', { name: 'github.com/ada' }).getAttribute('href')).toBe('https://github.com/ada');
    expect(within(section()).queryByText('LinkedIn')).toBeNull();
    expect(within(section()).queryByText('Website')).toBeNull();
  });

  it('still offers the contact page when the profile has no contact methods', async () => {
    stubApi({ '/profile': { status: 200, data: { ...PROFILE, email: null, socialLinks: { github: null, linkedin: null, website: null } } } });
    renderRoute('/');
    await screen.findByRole('heading', { level: 1, name: PROFILE.fullName });
    expect(
      within(section())
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Send a message']);
    expect(within(section()).queryByRole('term')).toBeNull();
  });
});

describe('contact methods', () => {
  it('orders methods and formats display text', () => {
    expect(
      contactMethods({
        email: 'a@b.co',
        socialLinks: { github: 'https://github.com/a/', linkedin: 'https://www.linkedin.com/in/a', website: 'https://a.dev' },
      }),
    ).toEqual([
      { label: 'Email', href: 'mailto:a@b.co', display: 'a@b.co' },
      { label: 'GitHub', href: 'https://github.com/a/', display: 'github.com/a' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/a', display: 'linkedin.com/in/a' },
      { label: 'Website', href: 'https://a.dev/', display: 'a.dev' },
    ]);
  });

  it('drops unsafe or malformed links', () => {
    expect(safeHref('javascript:alert(1)')).toBeNull();
    expect(safeHref('data:text/html,hi')).toBeNull();
    expect(safeHref('not a url')).toBeNull();
    expect(safeHref('https://ok.example/x')).toBe('https://ok.example/x');
    expect(contactMethods({ email: null, socialLinks: { github: 'javascript:alert(1)', linkedin: null, website: null } })).toEqual([]);
  });
});
