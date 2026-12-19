import { useEffect, useReducer } from 'react';
import { DEVICES, type DetectedStatus, SPIKE_DEVICE_ID, UTILIZATION_THRESHOLD, deviceById, pollStatus, uplinkMbps } from '../data/network';

/** One automatic poll every this many milliseconds (standing in for a five-minute polling cycle). */
export const POLL_INTERVAL_MS = 2500;

export type Alert = { id: number; poll: number; severity: 'critical' | 'warning' | 'recovery' | 'info'; text: string };

type State = {
  failed: string[];
  spike: boolean;
  poll: number;
  detected: Record<string, DetectedStatus>;
  highUtilization: boolean;
  alerts: Alert[];
  autoPoll: boolean;
};

type Action =
  { type: 'toggleFailure'; deviceId: string } | { type: 'toggleSpike' } | { type: 'poll' } | { type: 'toggleAutoPoll' } | { type: 'reset' };

const allUp = Object.fromEntries(DEVICES.map((d) => [d.id, 'up' as DetectedStatus]));
const initialState: State = { failed: [], spike: false, poll: 1, detected: allUp, highUtilization: false, alerts: [], autoPoll: true };

function runPoll(state: State): State {
  const poll = state.poll + 1;
  const failed = new Set(state.failed);
  const detected = Object.fromEntries(DEVICES.map((d) => [d.id, pollStatus(d, failed)])) as Record<string, DetectedStatus>;
  const alerts = [...state.alerts];
  const add = (severity: Alert['severity'], text: string) => alerts.push({ id: alerts.length + 1, poll, severity, text });

  for (const d of DEVICES) {
    const before = state.detected[d.id];
    const after = detected[d.id];
    if (before === after) continue;
    if (after === 'down') add('critical', `${d.name} (${d.ip}) is down: ping and SNMP checks failed.`);
    else if (after === 'unreachable') add('info', `${d.name} is unreachable because a device it depends on is down. Its alerts are suppressed.`);
    else if (before === 'down') add('recovery', `${d.name} recovered and is answering checks again.`);
    else add('info', `${d.name} is reachable again.`);
  }

  const spikeDevice = deviceById(SPIKE_DEVICE_ID);
  const high = detected[SPIKE_DEVICE_ID] === 'up' && uplinkMbps(spikeDevice, poll, state.spike) / spikeDevice.capacityMbps > UTILIZATION_THRESHOLD;
  if (high && !state.highUtilization) add('warning', `${spikeDevice.name} uplink is above ${UTILIZATION_THRESHOLD * 100}% utilization.`);
  if (!high && state.highUtilization) add('recovery', `${spikeDevice.name} uplink utilization is back to normal.`);

  return { ...state, poll, detected, highUtilization: high, alerts };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'toggleFailure': {
      const failed = state.failed.includes(action.deviceId)
        ? state.failed.filter((id) => id !== action.deviceId)
        : [...state.failed, action.deviceId];
      return { ...state, failed };
    }
    case 'toggleSpike':
      return { ...state, spike: !state.spike };
    case 'poll':
      return runPoll(state);
    case 'toggleAutoPoll':
      return { ...state, autoPoll: !state.autoPoll };
    case 'reset':
      return initialState;
  }
}

export function useNetworkMonitoring() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (!state.autoPoll) return;
    const timer = setInterval(() => dispatch({ type: 'poll' }), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [state.autoPoll]);

  return { state, dispatch };
}
