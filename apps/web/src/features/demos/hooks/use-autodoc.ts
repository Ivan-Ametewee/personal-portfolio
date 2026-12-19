import { useEffect, useReducer } from 'react';
import { type DemoVehicle, VEHICLES } from '../data/autodoc';

/** Simulated adapter delays. */
export const CONNECT_DELAY_MS = 600;
export const SCAN_DELAY_MS = 800;
export const LIVE_INTERVAL_MS = 1000;

type Connection = 'disconnected' | 'connecting' | 'connected';

type State = {
  vehicleId: string;
  connection: Connection;
  scanning: boolean;
  /** Codes found by the latest scan; null until a scan has run. */
  foundCodes: string[] | null;
  /** Codes stored in each simulated vehicle; clearing removes them until reset. */
  storedCodes: Record<string, string[]>;
  live: boolean;
  tick: number;
  history: string[];
};

type Action =
  | { type: 'select'; vehicleId: string }
  | { type: 'connect' }
  | { type: 'connected' }
  | { type: 'disconnect' }
  | { type: 'scan' }
  | { type: 'scanned' }
  | { type: 'clear'; code: string }
  | { type: 'toggleLive' }
  | { type: 'tick' }
  | { type: 'reset' };

const initialState: State = {
  vehicleId: VEHICLES[0]!.id,
  connection: 'disconnected',
  scanning: false,
  foundCodes: null,
  storedCodes: Object.fromEntries(VEHICLES.map((v) => [v.id, v.codes])),
  live: true,
  tick: 0,
  history: [],
};

export const vehicleById = (id: string): DemoVehicle => VEHICLES.find((v) => v.id === id) ?? VEHICLES[0]!;

function reducer(state: State, action: Action): State {
  const vehicle = vehicleById(state.vehicleId);
  const log = (entry: string) => [...state.history, entry];
  switch (action.type) {
    case 'select':
      return { ...state, vehicleId: action.vehicleId, connection: 'disconnected', foundCodes: null, scanning: false };
    case 'connect':
      return { ...state, connection: 'connecting' };
    case 'connected':
      return { ...state, connection: 'connected', history: log(`Connected to the ${vehicle.name}.`) };
    case 'disconnect':
      return { ...state, connection: 'disconnected', scanning: false, foundCodes: null, history: log(`Disconnected from the ${vehicle.name}.`) };
    case 'scan':
      return { ...state, scanning: true };
    case 'scanned': {
      const codes = state.storedCodes[vehicle.id] ?? [];
      const summary = codes.length === 0 ? 'no fault codes' : `${codes.length} fault code${codes.length === 1 ? '' : 's'} (${codes.join(', ')})`;
      return { ...state, scanning: false, foundCodes: codes, history: log(`Scanned the ${vehicle.name}: ${summary}.`) };
    }
    case 'clear': {
      const remaining = (state.storedCodes[vehicle.id] ?? []).filter((c) => c !== action.code);
      return {
        ...state,
        storedCodes: { ...state.storedCodes, [vehicle.id]: remaining },
        foundCodes: state.foundCodes?.filter((c) => c !== action.code) ?? null,
        history: log(`Cleared ${action.code} on the ${vehicle.name}.`),
      };
    }
    case 'toggleLive':
      return { ...state, live: !state.live };
    case 'tick':
      return { ...state, tick: state.tick + 1 };
    case 'reset':
      return initialState;
  }
}

export function useAutoDoc() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (state.connection !== 'connecting') return;
    const timer = setTimeout(() => dispatch({ type: 'connected' }), CONNECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.connection]);

  useEffect(() => {
    if (!state.scanning) return;
    const timer = setTimeout(() => dispatch({ type: 'scanned' }), SCAN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.scanning]);

  useEffect(() => {
    if (state.connection !== 'connected' || !state.live) return;
    const timer = setInterval(() => dispatch({ type: 'tick' }), LIVE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [state.connection, state.live]);

  return { state, dispatch, vehicle: vehicleById(state.vehicleId) };
}
