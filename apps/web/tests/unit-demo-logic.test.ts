import { describe, expect, it } from 'vitest';
import { LIVE_PARAMETERS, VEHICLES, readParameter } from '@/features/demos/data/autodoc';
import { OPENING, SEED_LEDGER, type QuestionId, type Transaction, answer, summarize } from '@/features/demos/data/foresight';
import { DEMO_TODAY, MEMBERS, hasBirthdayOn, renderMessage } from '@/features/demos/data/ksji';
import { DEVICES, SPIKE_DEVICE_ID, deviceById, pollStatus, uplinkMbps } from '@/features/demos/data/network';
import { EVENTS } from '@/features/demos/data/regipay';
import { priceOf } from '@/features/demos/hooks/use-regipay';

describe('ForeSight ledger arithmetic', () => {
  const tx = (t: Partial<Transaction> & Pick<Transaction, 'id' | 'type' | 'amount'>): Transaction =>
    ({ date: '2027-03-08', description: 'x', account: 'cash', customer: null, ...t }) as Transaction;

  it('adds sales and repayments, subtracts spending, and counts credit sales as receivables only', () => {
    const s = summarize([
      tx({ id: 'a', type: 'sale', amount: 100 }),
      tx({ id: 'b', type: 'credit_sale', amount: 80, account: null, customer: 'Kofi' }),
      tx({ id: 'c', type: 'repayment', amount: 30, customer: 'Kofi', account: 'momo' }),
      tx({ id: 'd', type: 'stock', amount: 40 }),
      tx({ id: 'e', type: 'withdrawal', amount: 10, account: 'momo' }),
    ]);
    expect(s.cash).toBe(OPENING.cash + 100 - 40);
    expect(s.momo).toBe(OPENING.momo + 30 - 10);
    expect(s.sales).toBe(180);
    expect(s.receivables).toEqual([{ customer: 'Kofi', owed: 50 }]);
  });

  it('cites only records that exist in the ledger, for every question', () => {
    const known = new Set(SEED_LEDGER.map((t) => t.id));
    for (const id of ['short-of-cash', 'who-owes', 'biggest-spend', 'next-week'] as QuestionId[]) {
      const a = answer(id, SEED_LEDGER);
      expect(a.facts.length).toBeGreaterThan(0);
      for (const fact of a.facts) for (const ref of fact.refs) expect(known.has(ref), `${id} cites ${ref}`).toBe(true);
    }
  });

  it('labels the forecast as an estimate with its basis', () => {
    const a = answer('next-week', SEED_LEDGER);
    expect(a.estimates).toHaveLength(1);
    expect(a.estimates[0]!.basis).toMatch(/Assumes/);
    expect(a.limits).toBeTruthy();
  });
});

describe('KSJI messages', () => {
  it('fills the template with the first name and leaves no placeholders', () => {
    for (const member of MEMBERS) {
      const text = renderMessage('birthday', member)!;
      expect(text).toContain(member.fullName.split(' ')[0]);
      expect(text).not.toMatch(/[{}]/);
    }
  });

  it('has no payment message for a member without a payment', () => {
    const unpaid = MEMBERS.find((m) => !m.lastPayment);
    if (unpaid) expect(renderMessage('payment', unpaid)).toBeNull();
    const paid = MEMBERS.find((m) => m.lastPayment)!;
    expect(renderMessage('payment', paid)).toContain(paid.lastPayment!.amount.toFixed(2));
  });

  it('matches birthdays by month and day only', () => {
    expect(hasBirthdayOn({ ...MEMBERS[0]!, birthday: DEMO_TODAY.slice(5) }, DEMO_TODAY)).toBe(true);
    expect(hasBirthdayOn({ ...MEMBERS[0]!, birthday: DEMO_TODAY.slice(5) }, `1999${DEMO_TODAY.slice(4)}`)).toBe(true);
    expect(hasBirthdayOn({ ...MEMBERS[0]!, birthday: '01-01' }, DEMO_TODAY)).toBe(false);
  });
});

describe('network monitoring model', () => {
  it('marks a failed device down and everything behind it unreachable', () => {
    const failed = new Set(['core']);
    const status = Object.fromEntries(DEVICES.map((d) => [d.id, pollStatus(d, failed)]));
    expect(status).toEqual({ wan: 'up', rtr: 'up', core: 'down', acc1: 'unreachable', acc2: 'unreachable', ap: 'unreachable', srv: 'unreachable' });
  });

  it('produces repeatable traffic within capacity and a spike above the warning level', () => {
    for (const d of DEVICES) {
      for (let poll = 1; poll < 20; poll++) {
        expect(uplinkMbps(d, poll, false)).toBe(uplinkMbps(d, poll, false));
        expect(uplinkMbps(d, poll, false)).toBeLessThan(d.capacityMbps * 0.8);
      }
    }
    const spiking = deviceById(SPIKE_DEVICE_ID);
    expect(uplinkMbps(spiking, 3, true) / spiking.capacityMbps).toBeGreaterThan(0.8);
  });
});

describe('RegiPay pricing', () => {
  it('multiplies the ticket price by the quantity', () => {
    const event = EVENTS[0]!;
    const ticket = event.tickets[1]!;
    expect(priceOf({ eventId: event.id, ticketId: ticket.id, quantity: 3 }).amount).toBe(ticket.price * 3);
  });

  it('falls back to the first event and ticket for unknown ids', () => {
    const { event, ticket } = priceOf({ eventId: 'missing', ticketId: 'missing', quantity: 1 });
    expect(event).toBe(EVENTS[0]);
    expect(ticket).toBe(EVENTS[0]!.tickets[0]);
  });
});

describe('AutoDoc live readings', () => {
  it('stays within each parameter swing and repeats for the same tick', () => {
    for (const vehicle of VEHICLES) {
      for (const param of LIVE_PARAMETERS) {
        const base = vehicle.idle[param.id] ?? param.base;
        for (let tick = 0; tick < 10; tick++) {
          const value = Number(readParameter(param, vehicle, tick));
          expect(Math.abs(value - base)).toBeLessThanOrEqual(param.swing + 10 ** -param.decimals);
          expect(readParameter(param, vehicle, tick)).toBe(readParameter(param, vehicle, tick));
        }
      }
    }
  });
});
