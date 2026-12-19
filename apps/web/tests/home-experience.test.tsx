import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const section = () => screen.getByRole('region', { name: 'Experience' });

describe('homepage experience preview', () => {
  it('previews the three most recent roles from the API', async () => {
    stubApi();
    renderRoute('/');
    await within(section()).findByRole('heading', { name: 'Software Engineer' });
    const entries = within(section()).getAllByRole('listitem');
    expect(entries.map((entry) => within(entry).getByRole('heading').textContent)).toEqual(['Software Engineer', 'Network Intern', 'IT Assistant']);
  });

  it('marks the current role and formats date ranges consistently', async () => {
    stubApi();
    renderRoute('/');
    await within(section()).findByRole('heading', { name: 'Software Engineer' });
    const [current, intern, service] = within(section()).getAllByRole('listitem');
    expect(within(current!).getByText('Current role')).toBeTruthy();
    expect(current!.textContent).toContain('Nov 2025 – Present');
    expect(within(intern!).queryByText('Current role')).toBeNull();
    expect(intern!.textContent).toContain('Sep 2024 – Nov 2024');
    expect(intern!.querySelector('time[datetime="2024-11-30"]')).toBeTruthy();
    expect(intern!.textContent).toContain('Netco, internship');
    expect(service!.textContent).toContain('Gov Office, national service');
    expect(current!.textContent).toContain('Acme Systems');
    expect(current!.textContent).not.toContain('employment');
  });

  it('links to the full experience page', async () => {
    stubApi();
    const { router } = renderRoute('/');
    fireEvent.click(await within(section()).findByRole('link', { name: 'Full experience' }));
    expect(router.state.location.pathname).toBe('/experience');
  });

  it('handles empty and failed responses', async () => {
    stubApi({ '/experience': [{ status: 500 }, { status: 200, data: { items: [] } }] });
    renderRoute('/');
    expect((await within(section()).findByRole('alert')).textContent).toContain('Experience could not be loaded');
    fireEvent.click(within(section()).getByRole('button', { name: 'Try again' }));
    expect(await within(section()).findByText('No experience published yet')).toBeTruthy();
  });
});
