import { Pause, Play, Plug, RotateCcw, ScanLine, Unplug } from 'lucide-react';
import type { ReactNode } from 'react';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from 'cn';
import { LIVE_PARAMETERS, SEVERITY_LABELS, type Severity, TROUBLE_CODES, VEHICLES, readParameter } from '../../data/autodoc';
import { useAutoDoc } from '../../hooks/use-autodoc';

const km = new Intl.NumberFormat('en-US');
const SEVERITY_STYLES: Record<Severity, string> = {
  low: 'border-input',
  moderate: 'border-primary/60 bg-accent',
  high: 'border-destructive bg-destructive/10',
};

function Panel({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  const id = `autodoc-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <section aria-labelledby={id} className={cn('rounded-lg border bg-card p-5', className)}>
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Simulated AutoDoc diagnostics session (default export for lazy loading). */
export default function AutoDocDemo() {
  const { state, dispatch, vehicle } = useAutoDoc();
  const connected = state.connection === 'connected';

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Vehicle connection">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="autodoc-vehicle">Demo vehicle</Label>
            <NativeSelect
              id="autodoc-vehicle"
              value={state.vehicleId}
              disabled={state.connection === 'connecting'}
              onChange={(e) => dispatch({ type: 'select', vehicleId: e.target.value })}
            >
              {VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </NativeSelect>
            <p className="text-sm text-muted-foreground">Odometer: {km.format(vehicle.odometerKm)} km</p>
          </div>
          <p role="status" className="text-sm">
            Status:{' '}
            <strong>
              {state.connection === 'connected'
                ? 'Connected to the demo adapter'
                : state.connection === 'connecting'
                  ? 'Connecting…'
                  : 'Not connected'}
            </strong>
          </p>
          {connected ? (
            <Button variant="outline" onClick={() => dispatch({ type: 'disconnect' })}>
              <Unplug aria-hidden="true" />
              Disconnect
            </Button>
          ) : (
            <Button onClick={() => dispatch({ type: 'connect' })} disabled={state.connection === 'connecting'}>
              <Plug aria-hidden="true" />
              Connect to simulated vehicle
            </Button>
          )}
        </div>
      </Panel>

      <Panel title="Live data">
        {connected ? (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3">
              {LIVE_PARAMETERS.map((param) => (
                <div key={param.id} className="rounded-md border p-3">
                  <dt className="text-sm text-muted-foreground">{param.label}</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums">
                    {readParameter(param, vehicle, state.tick)} <span className="text-sm font-normal text-muted-foreground">{param.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <Button variant="outline" size="sm" onClick={() => dispatch({ type: 'toggleLive' })}>
              {state.live ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {state.live ? 'Pause live data' : 'Resume live data'}
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Connect to a vehicle to see engine readings at idle.</p>
        )}
      </Panel>

      <Panel title="Diagnostic trouble codes" className="lg:col-span-2">
        {!connected ? (
          <p className="text-sm text-muted-foreground">Connect to a vehicle to read its fault codes.</p>
        ) : (
          <div className="space-y-4">
            <Button onClick={() => dispatch({ type: 'scan' })} disabled={state.scanning}>
              <ScanLine aria-hidden="true" />
              Read fault codes
            </Button>
            {state.scanning && <LoadingState label="Reading fault codes…" />}
            {!state.scanning && state.foundCodes?.length === 0 && <p>No fault codes stored. The engine control unit reports no faults.</p>}
            {!state.scanning && state.foundCodes && state.foundCodes.length > 0 && (
              <>
                <ul className="grid gap-3 md:grid-cols-2">
                  {state.foundCodes.map((code) => {
                    const dtc = TROUBLE_CODES[code]!;
                    return (
                      <li key={code} className={cn('rounded-md border p-4', SEVERITY_STYLES[dtc.severity])}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-semibold">
                            {dtc.code}: {dtc.title}
                          </h3>
                          <span className="text-sm">Severity: {SEVERITY_LABELS[dtc.severity]}</span>
                        </div>
                        <p className="mt-2 text-sm">{dtc.explanation}</p>
                        <Button variant="outline" size="sm" className="mt-3" onClick={() => dispatch({ type: 'clear', code })}>
                          Clear {dtc.code}
                        </Button>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-sm text-muted-foreground">Clearing a code resets the warning; it does not repair the underlying fault.</p>
              </>
            )}
          </div>
        )}
      </Panel>

      <Panel title="Diagnostic history" className="lg:col-span-2">
        {state.history.length === 0 ? (
          <p className="text-sm text-muted-foreground">Connections, scans and cleared codes appear here.</p>
        ) : (
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {state.history.map((entry, i) => (
              <li key={i}>{entry}</li>
            ))}
          </ol>
        )}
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
