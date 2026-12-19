import { useEffect, useReducer } from 'react';
import { type Attendee, EVENTS, type Registration, SEED_REGISTRATIONS } from '../data/regipay';

/** How long the simulated payment verification takes. */
export const VERIFY_DELAY_MS = 700;

export type Selection = { eventId: string; ticketId: string; quantity: number };
export type Outcome = 'success' | 'failure';

type State = {
  step: 'details' | 'ticket' | 'review' | 'verifying' | 'result';
  attendee: Attendee | null;
  selection: Selection;
  outcome: Outcome | null;
  registrations: Registration[];
  lastRegistration: Registration | null;
};

type Action =
  | { type: 'details'; attendee: Attendee }
  | { type: 'ticket'; selection: Selection }
  | { type: 'back' }
  | { type: 'pay'; outcome: Outcome }
  | { type: 'verified' }
  | { type: 'retry' }
  | { type: 'reset' };

const firstEvent = EVENTS[0]!;
const initialState: State = {
  step: 'details',
  attendee: null,
  selection: { eventId: firstEvent.id, ticketId: firstEvent.tickets[0]!.id, quantity: 1 },
  outcome: null,
  registrations: SEED_REGISTRATIONS,
  lastRegistration: null,
};

export function priceOf(selection: Selection) {
  const event = EVENTS.find((e) => e.id === selection.eventId) ?? firstEvent;
  const ticket = event.tickets.find((t) => t.id === selection.ticketId) ?? event.tickets[0]!;
  return { event, ticket, amount: ticket.price * selection.quantity };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'details':
      return { ...state, attendee: action.attendee, step: 'ticket' };
    case 'ticket':
      return { ...state, selection: action.selection, step: 'review' };
    case 'back':
      return { ...state, step: state.step === 'review' ? 'ticket' : 'details' };
    case 'pay':
      return { ...state, outcome: action.outcome, step: 'verifying' };
    case 'verified': {
      // As in RegiPay, a registration exists only once payment is verified.
      if (state.outcome !== 'success' || !state.attendee) return { ...state, step: 'result', lastRegistration: null };
      const { event, ticket, amount } = priceOf(state.selection);
      const registration: Registration = {
        ...state.attendee,
        reference: `RGP-${1001 + state.registrations.length}`,
        eventName: event.name,
        ticketName: ticket.name,
        quantity: state.selection.quantity,
        amount,
      };
      return { ...state, step: 'result', registrations: [...state.registrations, registration], lastRegistration: registration };
    }
    case 'retry':
      return { ...state, step: 'review', outcome: null };
    case 'reset':
      return initialState;
  }
}

export function useRegiPay() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (state.step !== 'verifying') return;
    const timer = setTimeout(() => dispatch({ type: 'verified' }), VERIFY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.step]);

  return { state, dispatch };
}
