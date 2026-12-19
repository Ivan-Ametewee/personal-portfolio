import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EXPERIENCE, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

describe('experience page', () => {
  it('lists every role from /experience, most recent first', async () => {
    const fetchSpy = stubApi();
    renderRoute('/experience');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Experience');
    await screen.findByRole('heading', { level: 2, name: 'Software Engineer' });
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(EXPERIENCE.map((e) => e.position));
    expect(fetchSpy.mock.calls.some(([url]) => String(url).endsWith('/api/v1/experience'))).toBe(true);
  });

  it('identifies the current role and shows readable details', async () => {
    stubApi({
      '/experience': {
        status: 200,
        data: {
          items: [
            { ...EXPERIENCE[0], description: 'First.\n\nSecond.', achievements: ['Cut costs'], technologies: ['TypeScript', 'AWS'] },
            EXPERIENCE[1],
          ],
        },
      },
    });
    renderRoute('/experience');
    const current = (await screen.findByRole('heading', { level: 2, name: 'Software Engineer' })).closest('article')!;
    expect(within(current).getByText('Current role')).toBeTruthy();
    expect(current.textContent).toContain('Nov 2025 – Present');
    expect(within(current).getByText('Accra')).toBeTruthy();
    expect(within(current).getByText('Second.')).toBeTruthy();
    expect(within(current).getByRole('heading', { level: 3, name: 'Responsibilities' })).toBeTruthy();
    expect(within(current).getByText('Build services.')).toBeTruthy();
    expect(within(current).getByText('Cut costs')).toBeTruthy();
    expect(current.textContent).toContain('TypeScript, AWS');

    const past = screen.getByRole('heading', { level: 2, name: 'Network Intern' }).closest('article')!;
    expect(within(past).queryByText('Current role')).toBeNull();
    expect(within(past).queryByRole('heading', { level: 3 })).toBeNull();
    expect(past.textContent).toContain('Netco, internship');
  });

  it('shows error, retry and empty states', async () => {
    stubApi({ '/experience': [{ status: 500 }, { status: 200, data: { items: [] } }] });
    renderRoute('/experience');
    expect((await screen.findByRole('alert')).textContent).toContain('Experience could not be loaded');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No experience published yet')).toBeTruthy();
  });
});
