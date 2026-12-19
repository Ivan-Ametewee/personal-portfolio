import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const WAIT = { timeout: 3000 };
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const history = () => within(screen.getByRole('region', { name: 'Message history' }));
const entries = () => history().queryAllByRole('listitem');

async function openDemo() {
  const spy = stubApi();
  renderRoute('/demos/ksji-connect');
  await screen.findByRole('heading', { level: 2, name: 'Member records' }, WAIT);
  return spy;
}

describe('KSJI Connect demo', () => {
  it('shows fictional members and is labelled as a simulation', async () => {
    await openDemo();
    expect(screen.getByRole('note').textContent).toContain('No SMS is sent.');
    const rows = within(screen.getByRole('table', { name: 'Fictional members' })).getAllByRole('row');
    expect(rows).toHaveLength(6);
    expect(rows.slice(1).every((row) => /\+233 20 000 01\d\d/.test(row.textContent ?? ''))).toBe(true);
  });

  it('previews templates filled with the selected member’s details', async () => {
    await openDemo();
    expect(screen.getByRole('article', { name: 'Birthday greeting' }).textContent).toContain('Template: Happy birthday, {firstName}!');
    click('Select Yaw Sampleton');
    expect(screen.getByRole('heading', { level: 2, name: 'Messages for Yaw Sampleton' })).toBeTruthy();
    const payment = screen.getByRole('article', { name: 'Payment appreciation' });
    expect(payment.textContent).toContain('Dear Yaw, thank you for your payment of GHS 100.00 received on Mar 12.');
    expect(payment.textContent).toMatch(/\d+ characters, 1 SMS/);
    expect(screen.getByRole('button', { name: 'Select Yaw Sampleton' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('simulates a birthday message and its delivery without contacting any service', async () => {
    const spy = await openDemo();
    click('Select Esi Demoah');
    expect(screen.getByRole('article', { name: 'Payment appreciation' }).textContent).toContain('No payment on record');
    click('Simulate birthday message');
    expect(entries()).toHaveLength(1);
    expect(entries()[0]!.textContent).toContain('Queued at the gateway');
    expect(entries()[0]!.textContent).toContain('Happy birthday, Esi!');
    await waitFor(() => expect(entries()[0]!.textContent).toContain('Delivered (simulated)'), WAIT);
    expect(spy.mock.calls.every(([url]) => new URL(String(url)).pathname.startsWith('/api/v1/'))).toBe(true);
  });

  it('simulates a payment appreciation message', async () => {
    await openDemo();
    click('Select Abena Mensimah');
    click('Simulate payment appreciation');
    expect(entries()[0]!.textContent).toContain('Payment appreciation to Abena Mensimah');
    expect(entries()[0]!.textContent).toContain('GHS 50.00');
  });

  it('the scheduled check greets only members whose birthday is the demo date', async () => {
    await openDemo();
    click('Run the scheduled daily check');
    expect(screen.getByRole('status').textContent).toBe('Found 2 birthdays today and queued greetings.');
    const sent = entries().map((li) => li.textContent);
    expect(sent).toHaveLength(2);
    expect(sent.some((t) => t?.includes('Abena Mensimah'))).toBe(true);
    expect(sent.some((t) => t?.includes('Esi Demoah'))).toBe(true);
    expect(sent.every((t) => t?.includes('Scheduled daily check'))).toBe(true);
  });

  it('resets the history and selection', async () => {
    await openDemo();
    click('Select Yaw Sampleton');
    click('Simulate payment appreciation');
    click('Reset the demo');
    expect(entries()).toHaveLength(0);
    expect(screen.getByRole('heading', { level: 2, name: 'Message templates' })).toBeTruthy();
  });
});
