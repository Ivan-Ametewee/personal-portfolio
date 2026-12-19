import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEVICES } from '@/features/demos/data/network';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const WAIT = { timeout: 4000 };
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const device = (name: string) => within(screen.getByRole('article', { name }));
const status = (name: string) => device(name).getByText(/^(Up|Down|Unreachable)$/).textContent;
const alerts = () =>
  within(screen.getByRole('region', { name: /^Alerts/ }))
    .queryAllByRole('listitem')
    .map((li) => li.textContent ?? '');
const choose = (id: string) => fireEvent.change(screen.getByLabelText('Device'), { target: { value: id } });

/** Opens the demo with automatic polling paused, so each poll is triggered by the test. */
async function openDemo() {
  const spy = stubApi();
  renderRoute('/demos/network-monitoring');
  await screen.findByRole('heading', { level: 2, name: 'Topology and device status' }, WAIT);
  click('Pause polling');
  return spy;
}

describe('network monitoring demo', () => {
  it('uses only documentation-range addresses', () => {
    for (const d of DEVICES) expect(d.ip).toMatch(/^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$/);
  });

  it('shows every fictional device up with uplink utilization', async () => {
    const spy = await openDemo();
    expect(screen.getByRole('note').textContent).toContain('No real network is connected.');
    expect(within(screen.getByRole('region', { name: 'Topology and device status' })).getAllByRole('article')).toHaveLength(DEVICES.length);
    for (const d of DEVICES) expect(status(d.name)).toBe('Up');
    expect(device('core-sw-01').getByText(/of 10000 Mbps \(\d+%\)/)).toBeTruthy();
    expect(spy.mock.calls.every(([url]) => new URL(String(url)).pathname.startsWith('/api/v1/'))).toBe(true);
  });

  it('detects an outage at the next poll and suppresses alerts for dependent devices', async () => {
    await openDemo();
    choose('acc2');
    click('Simulate an outage');
    expect(status('access-sw-02')).toBe('Up');
    expect(device('access-sw-02').getByText('Outage simulated. The next poll will detect it.')).toBeTruthy();
    expect(alerts()).toEqual([]);

    click('Poll now');
    expect(status('access-sw-02')).toBe('Down');
    expect(status('ap-floor2-01')).toBe('Unreachable');
    expect(status('access-sw-01')).toBe('Up');
    const raised = alerts();
    expect(raised.filter((a) => a.startsWith('Critical'))).toHaveLength(1);
    expect(raised.some((a) => a.includes('access-sw-02 (192.0.2.12) is down'))).toBe(true);
    expect(raised.some((a) => a.includes('ap-floor2-01 is unreachable') && a.includes('suppressed'))).toBe(true);
    expect(screen.getByRole('heading', { name: 'Alerts (1 raised)' })).toBeTruthy();

    click('Restore the device');
    click('Poll now');
    expect(status('access-sw-02')).toBe('Up');
    expect(status('ap-floor2-01')).toBe('Up');
    expect(alerts()[0]).toContain('reachable again');
    expect(alerts().some((a) => a.startsWith('Recovered') && a.includes('access-sw-02 recovered'))).toBe(true);
  });

  it('raises and clears a utilization warning for a traffic spike', async () => {
    await openDemo();
    click('Simulate a traffic spike');
    click('Poll now');
    expect(device('edge-rtr-01').getByText('920 of 1000 Mbps (92%)')).toBeTruthy();
    expect(alerts()[0]).toContain('edge-rtr-01 uplink is above 80% utilization.');
    click('End the traffic spike');
    click('Poll now');
    expect(alerts()[0]).toContain('uplink utilization is back to normal');
  });

  it('polls automatically until paused', async () => {
    stubApi();
    renderRoute('/demos/network-monitoring');
    await screen.findByText(/^Poll 1\./, undefined, WAIT);
    await screen.findByText(/^Poll 2\./, undefined, WAIT);
    click('Pause polling');
    expect(screen.getByText(/Automatic polling is paused/)).toBeTruthy();
  });

  it('resets the network', async () => {
    await openDemo();
    choose('core');
    click('Simulate an outage');
    click('Poll now');
    await waitFor(() => expect(status('core-sw-01')).toBe('Down'));
    click('Reset the demo');
    expect(status('core-sw-01')).toBe('Up');
    expect(alerts()).toEqual([]);
  });
});
