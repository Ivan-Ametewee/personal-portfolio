import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROFILE, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const education = () => screen.getByRole('region', { name: 'Education' });

describe('about page', () => {
  it('has a single page heading and shows the full biography', async () => {
    stubApi();
    renderRoute('/about');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('About');
    const background = screen.getByRole('region', { name: 'Background' });
    await within(background).findByText(PROFILE.headline);
    const paragraphs = PROFILE.biography.split(/\n\s*\n/);
    for (const paragraph of paragraphs) expect(within(background).getByText(paragraph.trim())).toBeTruthy();
    expect(background.textContent).toContain(`Based in ${PROFILE.location}.`);
  });

  it('lists education with optional details only when present', async () => {
    stubApi();
    renderRoute('/about');
    await within(education()).findByRole('heading', { name: 'BSc Computer Engineering' });
    const [degree, school] = within(education()).getAllByRole('listitem');
    expect(degree!.textContent).toContain('Sep 2021 – Jul 2025');
    expect(degree!.textContent).toContain('University of Ghana');
    expect(within(degree!).getByText('Networks')).toBeTruthy();
    expect(within(degree!).getByText('First Class')).toBeTruthy();
    expect(degree!.textContent).toContain('Final project on fault diagnosis.');
    expect(school!.textContent).toContain('Jun 2020');
    expect(within(school!).queryByText('Grade')).toBeNull();
    expect(within(school!).queryByText('Specialization')).toBeNull();
  });

  it('shows errors per section with a retry and an empty education state', async () => {
    stubApi({ '/education': [{ status: 500 }, { status: 200, data: { items: [] } }] });
    renderRoute('/about');
    expect((await within(education()).findByRole('alert')).textContent).toContain('Education could not be loaded');
    expect(await screen.findByText(PROFILE.headline)).toBeTruthy();
    fireEvent.click(within(education()).getByRole('button', { name: 'Try again' }));
    expect(await within(education()).findByText('No education records published yet')).toBeTruthy();
  });
});
