import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const WAIT = { timeout: 3000 };
/** Intl puts a non-breaking space between the currency code and the amount. */
const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\u00a0/g, ' ');
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const organizer = () => within(screen.getByRole('region', { name: 'Organizer view: paid participants' }));

async function openDemo() {
  const spy = stubApi();
  renderRoute('/demos/regipay');
  await screen.findByRole('heading', { level: 2, name: 'Details' }, WAIT);
  return spy;
}

async function fillDetailsAndContinue() {
  type('Full name', 'Ama Test');
  type('Email', 'ama@example.com');
  type('Phone', '024 123 4567');
  click('Continue to tickets');
  await screen.findByRole('heading', { level: 2, name: 'Ticket' });
}

describe('RegiPay demo', () => {
  it('is labelled as a simulation with no real payment', async () => {
    await openDemo();
    expect(screen.getByRole('heading', { level: 1, name: 'RegiPay demo' })).toBeTruthy();
    expect(screen.getByRole('note').textContent).toContain('No Paystack transaction is made');
  });

  it('validates attendee details', async () => {
    await openDemo();
    type('Email', 'not-an-email');
    click('Continue to tickets');
    expect(await screen.findByText('Enter a name of at least 2 characters.')).toBeTruthy();
    expect(screen.getByText('A valid email address is required.')).toBeTruthy();
    expect(screen.getByText('Enter a phone number of 9 to 16 digits.')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Details' })).toBeTruthy();
  });

  it('updates the amount as the ticket, quantity and event change', async () => {
    await openDemo();
    await fillDetailsAndContinue();
    const total = () => text(screen.getByText(/^Total:/));
    expect(total()).toBe('Total: GHS 30.00');
    fireEvent.click(screen.getByRole('radio', { name: /VIP/ }));
    expect(total()).toBe('Total: GHS 200.00');
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '3' } });
    expect(total()).toBe('Total: GHS 600.00');
    fireEvent.change(screen.getByLabelText('Event'), { target: { value: 'dev-workshop' } });
    expect((screen.getByRole('radio', { name: /Standard/ }) as HTMLInputElement).checked).toBe(true);
    expect(total()).toBe('Total: GHS 150.00');
  });

  it('confirms the registration only after a successful simulated payment', async () => {
    const spy = await openDemo();
    expect(organizer().getAllByRole('listitem')).toHaveLength(2);
    await fillDetailsAndContinue();
    fireEvent.click(screen.getByRole('radio', { name: /Regular/ }));
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '2' } });
    click('Review order');
    expect(await screen.findByText('GHS 160.00')).toBeTruthy();
    expect(screen.getByText('Ama Test, ama@example.com')).toBeTruthy();
    click('Simulate successful payment');
    expect(screen.getByText('Verifying the simulated payment…')).toBeTruthy();
    expect(organizer().getAllByRole('listitem')).toHaveLength(2);
    const status = await screen.findByText('Payment verified. Registration confirmed.', undefined, WAIT);
    expect(status.closest('[role="status"]')!.textContent).toContain('RGP-1003');
    const rows = organizer().getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[2]!.textContent).toContain('Ama Test');
    expect(text(rows[2])).toContain('GHS 160.00');
    expect(spy.mock.calls.some(([url]) => /paystack/i.test(String(url)))).toBe(false);
    expect(spy.mock.calls.every(([url]) => new URL(String(url)).pathname.startsWith('/api/v1/'))).toBe(true);
  });

  it('creates no registration when the simulated payment fails, and allows a retry', async () => {
    await openDemo();
    await fillDetailsAndContinue();
    click('Review order');
    click('Simulate failed payment');
    const alert = await screen.findByRole('alert', undefined, WAIT);
    expect(alert.textContent).toContain('Payment failed. No registration was created.');
    expect(organizer().getAllByRole('listitem')).toHaveLength(2);
    click('Try the payment again');
    expect(await screen.findByRole('button', { name: 'Simulate successful payment' })).toBeTruthy();
  });

  it('resets to the starting state', async () => {
    await openDemo();
    await fillDetailsAndContinue();
    click('Review order');
    click('Simulate successful payment');
    await screen.findByText('Payment verified. Registration confirmed.', undefined, WAIT);
    click('Reset the demo');
    expect(await screen.findByRole('heading', { level: 2, name: 'Details' })).toBeTruthy();
    expect((screen.getByLabelText('Full name') as HTMLInputElement).value).toBe('');
    expect(organizer().getAllByRole('listitem')).toHaveLength(2);
  });
});
