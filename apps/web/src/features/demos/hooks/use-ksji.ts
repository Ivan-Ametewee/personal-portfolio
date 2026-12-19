import { useEffect, useReducer } from 'react';
import { DEMO_TODAY, MEMBERS, type MessageKind, hasBirthdayOn, renderMessage } from '../data/ksji';

/** How long the simulated SMS gateway takes to report delivery. */
export const DELIVERY_DELAY_MS = 700;

export type SentMessage = {
  id: number;
  memberId: string;
  recipient: string;
  phone: string;
  kind: MessageKind;
  text: string;
  trigger: string;
  status: 'queued' | 'delivered';
};

type State = { selectedId: string | null; messages: SentMessage[]; lastCheck: string | null };
type Action =
  | { type: 'select'; memberId: string }
  | { type: 'send'; memberId: string; kind: MessageKind }
  | { type: 'scheduledCheck' }
  | { type: 'delivered' }
  | { type: 'reset' };

const initialState: State = { selectedId: null, messages: [], lastCheck: null };

function queue(state: State, memberId: string, kind: MessageKind, trigger: string): SentMessage[] {
  const member = MEMBERS.find((m) => m.id === memberId);
  const text = member && renderMessage(kind, member);
  if (!member || !text) return state.messages;
  return [
    ...state.messages,
    { id: state.messages.length + 1, memberId, recipient: member.fullName, phone: member.phone, kind, text, trigger, status: 'queued' },
  ];
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'select':
      return { ...state, selectedId: action.memberId };
    case 'send':
      return { ...state, messages: queue(state, action.memberId, action.kind, 'Sent manually') };
    case 'scheduledCheck': {
      // The scheduled run greets every member whose birthday is today.
      let next = state;
      for (const member of MEMBERS.filter((m) => hasBirthdayOn(m, DEMO_TODAY))) {
        next = { ...next, messages: queue(next, member.id, 'birthday', 'Scheduled daily check') };
      }
      const found = next.messages.length - state.messages.length;
      return {
        ...next,
        lastCheck: found === 0 ? 'No birthdays today.' : `Found ${found} birthday${found === 1 ? '' : 's'} today and queued greetings.`,
      };
    }
    case 'delivered':
      return { ...state, messages: state.messages.map((m) => (m.status === 'queued' ? { ...m, status: 'delivered' } : m)) };
    case 'reset':
      return initialState;
  }
}

export function useKsjiConnect() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const pending = state.messages.some((m) => m.status === 'queued');

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => dispatch({ type: 'delivered' }), DELIVERY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pending, state.messages.length]);

  return { state, dispatch, selected: MEMBERS.find((m) => m.id === state.selectedId) ?? null };
}
