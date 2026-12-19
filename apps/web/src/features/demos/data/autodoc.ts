/** Synthetic AutoDoc fixtures. Vehicles are fictional; codes use the public generic OBD-II definitions. */

export type Severity = 'low' | 'moderate' | 'high';
export type TroubleCode = { code: string; title: string; severity: Severity; explanation: string };
export type LiveParameter = { id: string; label: string; unit: string; base: number; swing: number; decimals: number };
export type DemoVehicle = { id: string; name: string; odometerKm: number; codes: string[]; idle: Record<string, number> };

export const TROUBLE_CODES: Record<string, TroubleCode> = {
  P0171: {
    code: 'P0171',
    title: 'System too lean (bank 1)',
    severity: 'moderate',
    explanation: 'The engine is getting too much air or too little fuel. Common causes are a vacuum leak or a dirty air flow sensor.',
  },
  P0300: {
    code: 'P0300',
    title: 'Random or multiple cylinder misfire',
    severity: 'high',
    explanation: 'One or more cylinders are not firing properly. Driving on it can damage the catalytic converter, so it should be checked soon.',
  },
  P0420: {
    code: 'P0420',
    title: 'Catalyst efficiency below threshold (bank 1)',
    severity: 'moderate',
    explanation: 'The catalytic converter is not cleaning exhaust gases as well as it should. It may be worn, or an oxygen sensor may be faulty.',
  },
  P0442: {
    code: 'P0442',
    title: 'Evaporative emission system small leak',
    severity: 'low',
    explanation: 'A small leak in the fuel vapour system. A loose fuel cap is a frequent cause.',
  },
  P0128: {
    code: 'P0128',
    title: 'Coolant temperature below thermostat regulating temperature',
    severity: 'low',
    explanation: 'The engine takes too long to warm up, often because the thermostat is stuck open.',
  },
};

export const LIVE_PARAMETERS: LiveParameter[] = [
  { id: 'rpm', label: 'Engine speed', unit: 'rpm', base: 780, swing: 60, decimals: 0 },
  { id: 'coolant', label: 'Coolant temperature', unit: '°C', base: 88, swing: 2, decimals: 0 },
  { id: 'voltage', label: 'Battery voltage', unit: 'V', base: 14.1, swing: 0.15, decimals: 1 },
  { id: 'load', label: 'Engine load', unit: '%', base: 22, swing: 4, decimals: 0 },
];

export const VEHICLES: DemoVehicle[] = [
  { id: 'sedan', name: '2015 sample sedan', odometerKm: 142_300, codes: ['P0171', 'P0442'], idle: {} },
  { id: 'suv', name: '2018 sample SUV', odometerKm: 88_950, codes: ['P0420'], idle: { rpm: 720, coolant: 91 } },
  {
    id: 'pickup',
    name: '2012 sample pickup',
    odometerKm: 231_480,
    codes: ['P0300', 'P0128', 'P0442'],
    idle: { rpm: 840, coolant: 74, voltage: 13.6 },
  },
];

export const SEVERITY_LABELS: Record<Severity, string> = { low: 'Low', moderate: 'Moderate', high: 'High' };

/** A smooth, repeatable wobble so readings look live without randomness. */
export function readParameter(param: LiveParameter, vehicle: DemoVehicle, tick: number): string {
  const base = vehicle.idle[param.id] ?? param.base;
  const index = LIVE_PARAMETERS.indexOf(param) + 1;
  return (base + param.swing * Math.sin(tick * 0.9 + index * 1.7)).toFixed(param.decimals);
}
