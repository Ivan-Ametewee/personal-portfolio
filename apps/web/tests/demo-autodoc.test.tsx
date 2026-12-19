import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const WAIT = { timeout: 3000 };
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const region = (name: string) => within(screen.getByRole('region', { name }));
const codeHeadings = () =>
  region('Diagnostic trouble codes')
    .queryAllByRole('heading', { level: 3 })
    .map((h) => h.textContent);
const history = () =>
  region('Diagnostic history')
    .queryAllByRole('listitem')
    .map((li) => li.textContent);

async function openAndConnect() {
  const spy = stubApi();
  renderRoute('/demos/autodoc');
  await screen.findByRole('heading', { level: 2, name: 'Vehicle connection' }, WAIT);
  click('Connect to simulated vehicle');
  expect(screen.getByText('Connecting…')).toBeTruthy();
  await screen.findByText('Connected to the demo adapter', undefined, WAIT);
  return spy;
}

async function scan() {
  click('Read fault codes');
  expect(screen.getByText('Reading fault codes…')).toBeTruthy();
  await waitFor(() => expect(screen.queryByText('Reading fault codes…')).toBeNull(), WAIT);
}

describe('AutoDoc demo', () => {
  it('is labelled as a simulation and needs a simulated connection before scanning', async () => {
    stubApi();
    renderRoute('/demos/autodoc');
    await screen.findByRole('heading', { level: 2, name: 'Vehicle connection' }, WAIT);
    expect(screen.getByRole('note').textContent).toContain('No real vehicle is connected');
    expect(screen.getByText('Not connected')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Read fault codes' })).toBeNull();
  });

  it('reads the selected vehicle’s fault codes with explanations', async () => {
    const spy = await openAndConnect();
    await scan();
    expect(codeHeadings()).toEqual(['P0171: System too lean (bank 1)', 'P0442: Evaporative emission system small leak']);
    expect(region('Diagnostic trouble codes').getByText(/loose fuel cap/)).toBeTruthy();
    expect(history()).toEqual(['Connected to the 2015 sample sedan.', 'Scanned the 2015 sample sedan: 2 fault codes (P0171, P0442).']);
    expect(spy.mock.calls.every(([url]) => new URL(String(url)).pathname.startsWith('/api/v1/'))).toBe(true);
  });

  it('clears a simulated code, records it, and a new scan no longer finds it', async () => {
    await openAndConnect();
    await scan();
    click('Clear P0442');
    expect(codeHeadings()).toEqual(['P0171: System too lean (bank 1)']);
    expect(history().at(-1)).toBe('Cleared P0442 on the 2015 sample sedan.');
    await scan();
    expect(codeHeadings()).toEqual(['P0171: System too lean (bank 1)']);
    click('Clear P0171');
    await scan();
    expect(screen.getByText(/No fault codes stored/)).toBeTruthy();
  });

  it('scans a different vehicle after reconnecting', async () => {
    await openAndConnect();
    fireEvent.change(screen.getByLabelText('Demo vehicle'), { target: { value: 'pickup' } });
    expect(screen.getByText('Not connected')).toBeTruthy();
    expect(screen.getByText('Odometer: 231,480 km')).toBeTruthy();
    click('Connect to simulated vehicle');
    await screen.findByText('Connected to the demo adapter', undefined, WAIT);
    await scan();
    expect(codeHeadings()).toHaveLength(3);
    expect(region('Diagnostic trouble codes').getByText('Severity: High')).toBeTruthy();
  });

  it('shows live readings that update and can be paused', async () => {
    await openAndConnect();
    const rpm = () => region('Live data').getByText('Engine speed').nextElementSibling!.textContent;
    const first = rpm();
    expect(first).toMatch(/^\d+ rpm$/);
    await waitFor(() => expect(rpm()).not.toBe(first), WAIT);
    click('Pause live data');
    const paused = rpm();
    await new Promise((r) => setTimeout(r, 1300));
    expect(rpm()).toBe(paused);
    expect(screen.getByRole('button', { name: 'Resume live data' })).toBeTruthy();
  });

  it('resets everything, including cleared codes and history', async () => {
    await openAndConnect();
    await scan();
    click('Clear P0442');
    click('Reset the demo');
    expect(screen.getByText('Not connected')).toBeTruthy();
    expect(history()).toEqual([]);
    click('Connect to simulated vehicle');
    await screen.findByText('Connected to the demo adapter', undefined, WAIT);
    await scan();
    expect(codeHeadings()).toHaveLength(2);
  });
});
