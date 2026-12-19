import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const WAIT = { timeout: 3000 };

async function openDemo() {
  stubApi();
  renderRoute('/demos/enterprise-it-solutions');
  await screen.findByRole('heading', { level: 2, name: 'Solution areas' }, WAIT);
}

describe('enterprise IT solutions explorer', () => {
  it('explains what the page is without calling it a simulation, and disclaims endorsement', async () => {
    await openDemo();
    const note = screen.getByRole('note').textContent ?? '';
    expect(note).toContain('About this page.');
    expect(note).not.toContain('Simulated data');
    expect(note).toContain('Huawei does not endorse this page');
    expect(screen.getByText(/it is not endorsed by Huawei/)).toBeTruthy();
  });

  it('shows the selected solution area’s requirements and demonstration topics', async () => {
    await openDemo();
    const areas = within(screen.getByRole('group', { name: 'Solution areas' }));
    expect(areas.getAllByRole('button')).toHaveLength(5);
    expect(screen.getByRole('heading', { level: 3, name: 'Enterprise servers and storage' })).toBeTruthy();
    fireEvent.click(areas.getByRole('button', { name: 'Network access and switching' }));
    expect(areas.getByRole('button', { name: 'Network access and switching' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('heading', { level: 3, name: 'Network access and switching' })).toBeTruthy();
    expect(screen.getByText('Segmenting traffic with VLANs')).toBeTruthy();
    expect(screen.getByText('Switching and VLAN design for a site')).toBeTruthy();
  });

  it('describes the engagement in order and the owner’s role', async () => {
    await openDemo();
    const steps = within(screen.getByRole('region', { name: 'How an engagement usually runs' })).getAllByRole('listitem');
    expect(steps.map((s) => s.textContent?.split('.')[0])).toEqual(['1', '2', '3', '4', '5']);
    expect(within(screen.getByRole('region', { name: 'My role' })).getByText('Support for proof-of-concept activities')).toBeTruthy();
  });

  it('contains none of the details that still need permission to publish', async () => {
    await openDemo();
    const text = document.body.textContent ?? '';
    for (const withheld of [/Yamson/i, /Esri/i, /ICT Week/i, /purchase order/i, /\b15\b/, /three access points/i, /S3 product launch/i]) {
      expect(text).not.toMatch(withheld);
    }
  });
});
