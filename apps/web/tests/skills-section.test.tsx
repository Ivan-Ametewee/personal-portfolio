import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROFICIENCY_LABELS } from '@/features/skills/skills.api';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const section = () => screen.getByRole('region', { name: 'Skills' });

describe('skills section', () => {
  it('groups skills by category from the skills API and hides empty categories', async () => {
    const fetchSpy = stubApi();
    renderRoute('/about');
    await within(section()).findByRole('heading', { level: 3, name: 'Programming Languages' });
    expect(
      within(section())
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Programming Languages', 'Networking and Infrastructure']);
    const networking = within(section()).getByRole('region', { name: 'Networking and Infrastructure' });
    expect(
      within(networking)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['VLANsWorking knowledge', 'KubernetesLearning']);
    expect(fetchSpy.mock.calls.some(([url]) => String(url).endsWith('/api/v1/skill-categories'))).toBe(true);
  });

  it('uses proficiency labels that do not imply certifications', () => {
    for (const label of Object.values(PROFICIENCY_LABELS)) expect(label).not.toMatch(/certif|expert|master|professional|advanced/i);
  });

  it('shows error, retry and empty states', async () => {
    stubApi({
      '/skill-categories': [{ status: 500 }, { status: 200, data: { items: [{ id: 'x', name: 'Empty', description: null, skills: [] }] } }],
    });
    renderRoute('/about');
    expect((await within(section()).findByRole('alert')).textContent).toContain('Skills could not be loaded');
    fireEvent.click(within(section()).getByRole('button', { name: 'Try again' }));
    expect(await within(section()).findByText('No skills published yet')).toBeTruthy();
  });
});
