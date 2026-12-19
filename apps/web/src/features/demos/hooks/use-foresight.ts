import { useReducer } from 'react';
import { type QuestionId, SEED_LEDGER, type Transaction } from '../data/foresight';

type State = { ledger: Transaction[]; question: QuestionId | null };
type Action = { type: 'record'; tx: Omit<Transaction, 'id' | 'date'> } | { type: 'ask'; question: QuestionId } | { type: 'reset' };

/** The demo week's last day; new records are dated to it. */
export const DEMO_DATE = '2027-03-14';
const initialState: State = { ledger: SEED_LEDGER, question: null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'record': {
      const id = `T-${String(state.ledger.length + 1).padStart(2, '0')}`;
      return { ...state, ledger: [...state.ledger, { ...action.tx, id, date: DEMO_DATE }] };
    }
    case 'ask':
      return { ...state, question: action.question };
    case 'reset':
      return initialState;
  }
}

export function useForeSight() {
  const [state, dispatch] = useReducer(reducer, initialState);
  return { state, dispatch };
}
