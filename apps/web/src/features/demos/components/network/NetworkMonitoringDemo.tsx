import { Pause, Play, RefreshCw, RotateCcw } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from 'cn';
import { DEVICES, type DetectedStatus, type Device, UTILIZATION_THRESHOLD, childrenOf, uplinkMbps } from '../../data/network';
import { type Alert, useNetworkMonitoring } from '../../hooks/use-network';

const STATUS_LABELS: Record<DetectedStatus, string> = { up: 'Up', down: 'Down', unreachable: 'Unreachable' };
const STATUS_DOT: Record<DetectedStatus, string> = { up: 'bg-primary', down: 'bg-destructive', unreachable: 'bg-muted-foreground' };
const ALERT_LABELS: Record<Alert['severity'], string> = { critical: 'Critical', warning: 'Warning', recovery: 'Recovered', info: 'Info' };
const ALERT_STYLES: Record<Alert['severity'], string> = {
  critical: 'text-destructive',
  warning: 'text-foreground',
  recovery: 'text-primary',
  info: 'text-muted-foreground',
};

function Panel({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn('min-w-0 rounded-lg border bg-card p-5', className)}>
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

type TreeProps = { parentId: string | null; detected: Record<string, DetectedStatus>; failed: string[]; poll: number; spike: boolean };

/** The topology as a nested list: each device sits under the device it connects through. */
function Topology({ parentId, ...rest }: TreeProps) {
  const devices = childrenOf(parentId);
  if (devices.length === 0) return null;
  return (
    <ul className={cn('space-y-2', parentId && 'mt-2 ml-3 border-l pl-3 sm:ml-5 sm:pl-5')}>
      {devices.map((device) => (
        <li key={device.id}>
          <DeviceCard device={device} {...rest} />
          <Topology parentId={device.id} {...rest} />
        </li>
      ))}
    </ul>
  );
}

function DeviceCard({ device, detected, failed, poll, spike }: { device: Device } & Omit<TreeProps, 'parentId'>) {
  const status = detected[device.id]!;
  const mbps = uplinkMbps(device, poll, spike);
  const share = mbps / device.capacityMbps;
  return (
    <article aria-label={device.name} className={cn('rounded-md border p-3', status === 'down' && 'border-destructive bg-destructive/5')}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="font-medium break-all">{device.name}</h3>
        <span className="flex items-center gap-2 text-sm">
          <span aria-hidden="true" className={cn('size-2.5 rounded-full', STATUS_DOT[status])} />
          {STATUS_LABELS[status]}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">
        {device.role}, <span className="tabular-nums">{device.ip}</span>
      </p>
      {status === 'up' ? (
        <div className="mt-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Uplink</span>
            <span className={cn('tabular-nums', share > UTILIZATION_THRESHOLD && 'font-semibold text-destructive')}>
              {mbps} of {device.capacityMbps} Mbps ({Math.round(share * 100)}%)
            </span>
          </div>
          <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-muted">
            <div
              className={cn('h-full rounded-full', share > UTILIZATION_THRESHOLD ? 'bg-destructive' : 'bg-primary')}
              style={{ width: `${Math.min(100, share * 100)}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">No traffic data: the device did not answer the last poll.</p>
      )}
      {failed.includes(device.id) && status !== 'down' && <p className="mt-2 text-xs font-medium">Outage simulated. The next poll will detect it.</p>}
    </article>
  );
}

/** Simulated network monitoring dashboard (default export for lazy loading). */
export default function NetworkMonitoringDemo() {
  const { state, dispatch } = useNetworkMonitoring();
  const [target, setTarget] = useState('acc2');
  const targetFailed = state.failed.includes(target);
  const active = state.alerts.filter((a) => a.severity === 'critical' || a.severity === 'warning').length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Panel id="network-topology" title="Topology and device status" className="lg:row-span-2">
        <p className="mb-4 text-sm text-muted-foreground">
          Poll {state.poll}. {state.autoPoll ? 'Polling automatically; each poll stands for a five-minute check.' : 'Automatic polling is paused.'}
        </p>
        <Topology parentId={null} detected={state.detected} failed={state.failed} poll={state.poll} spike={state.spike} />
      </Panel>

      <Panel id="network-controls" title="Simulate an event">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="network-target">Device</Label>
            <NativeSelect id="network-target" value={target} onChange={(e) => setTarget(e.target.value)}>
              {DEVICES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant={targetFailed ? 'outline' : 'destructive'} onClick={() => dispatch({ type: 'toggleFailure', deviceId: target })}>
              {targetFailed ? 'Restore the device' : 'Simulate an outage'}
            </Button>
            <Button variant="outline" aria-pressed={state.spike} onClick={() => dispatch({ type: 'toggleSpike' })}>
              {state.spike ? 'End the traffic spike' : 'Simulate a traffic spike'}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button variant="outline" size="sm" onClick={() => dispatch({ type: 'poll' })}>
              <RefreshCw aria-hidden="true" />
              Poll now
            </Button>
            <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'toggleAutoPoll' })}>
              {state.autoPoll ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {state.autoPoll ? 'Pause polling' : 'Resume polling'}
            </Button>
          </div>
        </div>
      </Panel>

      <Panel id="network-alerts" title={`Alerts (${active} raised)`}>
        {state.alerts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No alerts. Simulate an outage or a traffic spike, then wait for the next poll.</p>
        ) : (
          <ol className="max-h-80 space-y-2 overflow-y-auto text-sm">
            {[...state.alerts].reverse().map((alert) => (
              <li key={alert.id} className="rounded-md border p-2">
                <span className={cn('font-semibold', ALERT_STYLES[alert.severity])}>{ALERT_LABELS[alert.severity]}</span>{' '}
                <span className="text-muted-foreground">(poll {alert.poll})</span> {alert.text}
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <Panel id="network-concepts" title="How the monitoring works" className="lg:col-span-2">
        <dl className="grid gap-4 text-sm md:grid-cols-2">
          <div>
            <dt className="font-medium">Polling</dt>
            <dd className="text-muted-foreground">
              Tools like LibreNMS check each device on a schedule with ping and SNMP. A failure is only seen at the next poll, so detection takes up
              to one polling interval.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Dependencies</dt>
            <dd className="text-muted-foreground">
              Devices behind a failed device cannot be checked. Marking them unreachable instead of down means one outage raises one alert, not a
              flood.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Thresholds</dt>
            <dd className="text-muted-foreground">
              Interface counters show how busy each link is. Crossing {UTILIZATION_THRESHOLD * 100}% of capacity raises a warning before users notice
              slowness.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Recovery</dt>
            <dd className="text-muted-foreground">
              When checks pass again, a recovery message closes the alert so the operations team knows the incident is over.
            </dd>
          </div>
        </dl>
      </Panel>

      <div className="lg:col-span-2">
        <Button variant="outline" onClick={() => dispatch({ type: 'reset' })}>
          <RotateCcw aria-hidden="true" />
          Reset the demo
        </Button>
      </div>
    </div>
  );
}
