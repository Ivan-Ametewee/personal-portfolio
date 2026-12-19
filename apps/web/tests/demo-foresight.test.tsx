import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { answer, SEED_LEDGER, summarize } from '@/features/demos/data/foresight';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const WAIT = { timeout: 3000 };
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const summary = () => within(screen.getByRole('region', { name: /^Cash summary/ }));
const figure = (label: string) => summary().getByText(label).nextElementSibling!.textContent;
const answerRegion = () => within(screen.getByRole('region', { name: 'Answer' }));

async function openDemo() {
  const spy = stubApi();
  renderRoute('/demos/foresight');
  await screen.findByRole('heading', { level: 2, name: 'Ledger' }, WAIT);
  return spy;
}

describe('ForeSight analyst (synthetic data)', () => {
  it('summarises the seed week from its records', () => {
    expect(summarize(SEED_LEDGER)).toEqual({
      cash: 970,
      momo: 400,
      opening: 800,
      sales: 2400,
      receivables: [
        { customer: 'Kofi’s Chop Bar', owed: 280 },
        { customer: 'Auntie Efe', owed: 250 },
      ],
    });
  });

  it('cites only records that exist in the ledger', () => {
    const known = new Set(SEED_LEDGER.map((tx) => tx.id));
    for (const id of ['short-of-cash', 'who-owes', 'biggest-spend', 'next-week'] as const) {
      for (const fact of answer(id, SEED_LEDGER).facts) {
        expect(fact.refs.length).toBeGreaterThan(0);
        expect(fact.refs.every((ref) => known.has(ref))).toBe(true);
      }
    }
  });
});

describe('ForeSight demo', () => {
  it('shows the sample ledger and cash summary, labelled as made up', async () => {
    const spy = await openDemo();
    expect(screen.getByRole('note').textContent).toContain('This is not an accounting service.');
    expect(within(screen.getByRole('table', { name: 'Sample transactions' })).getAllByRole('row')).toHaveLength(11);
    expect(figure('Cash in hand')).toBe('GHS 970');
    expect(figure('Mobile Money')).toBe('GHS 400');
    expect(figure('Sales this week')).toBe('GHS 2,400');
    expect(figure('Owed by customers')).toBe('GHS 530');
    expect(screen.getByText(/this demo calls no AI service/)).toBeTruthy();
    expect(spy.mock.calls.every(([url]) => new URL(String(url)).pathname.startsWith('/api/v1/'))).toBe(true);
  });

  it('answers with recorded facts that link to the cited records', async () => {
    await openDemo();
    click('I sold GHS 2,400 this week. Why am I still short of cash?');
    expect(answerRegion().getByText(/You hold GHS 1,370 now, up from GHS 800/)).toBeTruthy();
    expect(answerRegion().getByRole('heading', { name: 'Recorded facts' })).toBeTruthy();
    expect(answerRegion().getByText(/GHS 630 of sales were on credit.*GHS 530 is still owed/)).toBeTruthy();
    expect(answerRegion().getByRole('link', { name: 'T-04' }).getAttribute('href')).toBe('#ledger-T-04');
    expect(document.getElementById('ledger-T-04')!.className).toContain('bg-accent');
    expect(document.getElementById('ledger-T-01')!.className).not.toContain('bg-accent');
    expect(answerRegion().queryByText('Estimate, not a recorded figure')).toBeNull();
  });

  it('labels a forecast as an estimate with its assumptions', async () => {
    await openDemo();
    click('How much money might I have at the end of next week?');
    expect(answerRegion().getByRole('heading', { name: 'Estimate, not a recorded figure' })).toBeTruthy();
    expect(answerRegion().getByText(/About GHS 1,940 at the end of next week/)).toBeTruthy();
    expect(answerRegion().getByText(/Assumes sales, spending and withdrawals repeat exactly/)).toBeTruthy();
    expect(answerRegion().getByText(/One week of records is not enough/)).toBeTruthy();
  });

  it('records a validated transaction and updates the summary and answers', async () => {
    await openDemo();
    click('Record transaction');
    expect(await screen.findByText('Enter an amount such as 150 or 75.50.')).toBeTruthy();
    expect(screen.getByText('Describe the transaction in at least 3 characters.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'repayment' } });
    fireEvent.change(screen.getByLabelText('Amount (GHS)'), { target: { value: '250' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Paid in full' } });
    click('Record transaction');
    expect(await screen.findByText('Name the customer for credit and repayments.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Customer'), { target: { value: 'Auntie Efe' } });
    click('Record transaction');

    const row = await screen.findByText('Added by you');
    expect(row.closest('tr')!.textContent).toContain('T-11');
    expect(figure('Cash in hand')).toBe('GHS 1,220');
    expect(figure('Owed by customers')).toBe('GHS 280');
    click('Which customers owe me money?');
    expect(answerRegion().getByText('1 customer owes you GHS 280 in total.')).toBeTruthy();
  });

  it('resets the ledger and answer', async () => {
    await openDemo();
    fireEvent.change(screen.getByLabelText('Amount (GHS)'), { target: { value: '50' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Bread' } });
    click('Record transaction');
    await screen.findByText('Added by you');
    click('What did I spend the most on?');
    click('Reset the demo');
    expect(screen.queryByText('Added by you')).toBeNull();
    expect(screen.queryByRole('region', { name: 'Answer' })).toBeNull();
    expect(figure('Cash in hand')).toBe('GHS 970');
  });
});
