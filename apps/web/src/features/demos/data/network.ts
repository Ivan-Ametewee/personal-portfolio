/**
 * Synthetic network for the monitoring demo. Names are invented and every address comes from the
 * ranges reserved for documentation (RFC 5737), so none can belong to a real network.
 */

export type Device = { id: string; name: string; role: string; ip: string; parentId: string | null; capacityMbps: number; baseMbps: number };
export type DetectedStatus = 'up' | 'down' | 'unreachable';

export const DEVICES: Device[] = [
  { id: 'wan', name: 'isp-uplink', role: 'Internet provider gateway', ip: '203.0.113.1', parentId: null, capacityMbps: 1000, baseMbps: 380 },
  { id: 'rtr', name: 'edge-rtr-01', role: 'Edge router', ip: '198.51.100.1', parentId: 'wan', capacityMbps: 1000, baseMbps: 380 },
  { id: 'core', name: 'core-sw-01', role: 'Core switch', ip: '192.0.2.2', parentId: 'rtr', capacityMbps: 10000, baseMbps: 1150 },
  {
    id: 'acc1',
    name: 'access-sw-01',
    role: 'Access switch, floor 1 (VLAN 10)',
    ip: '192.0.2.11',
    parentId: 'core',
    capacityMbps: 1000,
    baseMbps: 310,
  },
  {
    id: 'acc2',
    name: 'access-sw-02',
    role: 'Access switch, floor 2 (VLAN 20)',
    ip: '192.0.2.12',
    parentId: 'core',
    capacityMbps: 1000,
    baseMbps: 260,
  },
  { id: 'ap', name: 'ap-floor2-01', role: 'Wireless access point', ip: '192.0.2.21', parentId: 'acc2', capacityMbps: 1000, baseMbps: 90 },
  { id: 'srv', name: 'srv-dns-dhcp-01', role: 'DNS and DHCP server', ip: '192.0.2.53', parentId: 'core', capacityMbps: 1000, baseMbps: 120 },
];

/** Utilization above this share of capacity raises a warning. */
export const UTILIZATION_THRESHOLD = 0.8;
/** The device whose uplink the traffic spike affects. */
export const SPIKE_DEVICE_ID = 'rtr';

export const deviceById = (id: string) => DEVICES.find((d) => d.id === id)!;
export const childrenOf = (id: string | null) => DEVICES.filter((d) => d.parentId === id);

function ancestors(device: Device): Device[] {
  const chain: Device[] = [];
  for (let parent = device.parentId; parent; parent = deviceById(parent).parentId) chain.push(deviceById(parent));
  return chain;
}

/** What a poll finds: a failed device is down; one behind a failed device cannot be reached to check. */
export function pollStatus(device: Device, failed: ReadonlySet<string>): DetectedStatus {
  if (failed.has(device.id)) return 'down';
  return ancestors(device).some((a) => failed.has(a.id)) ? 'unreachable' : 'up';
}

/** Uplink traffic at a poll: a smooth, repeatable wobble around each device's normal load. */
export function uplinkMbps(device: Device, poll: number, spike: boolean): number {
  if (spike && device.id === SPIKE_DEVICE_ID) return Math.round(device.capacityMbps * 0.92);
  const index = DEVICES.indexOf(device) + 1;
  return Math.round(device.baseMbps * (1 + 0.15 * Math.sin(poll * 1.3 + index)));
}
