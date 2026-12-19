import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from 'cn';
import { ACCOUNT_LABELS, BUSINESS_NAME, SEED_LEDGER, TX_LABELS, answer, cedis, questions, summarize } from '../../data/foresight';
import { useForeSight } from '../../hooks/use-foresight';
import { RecordTransactionForm } from './RecordTransactionForm';

const dayFormat = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const day = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));
const isOutflow = (type: string) => type === 'expense' || type === 'stock' || type === 'withdrawal';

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

function Refs({ refs }: { refs: string[] }) {
  return (
    <span className="text-muted-foreground">
      {' '}
      (records{' '}
      {refs.map((ref, i) => (
        <span key={ref}>
          {i > 0 && ', '}
          <a href={`#ledger-${ref}`} className="underline underline-offset-2">
            {ref}
          </a>
        </span>
      ))}
      )
    </span>
  );
}

/** Simulated ForeSight ledger and scripted analyst (default export for lazy loading). */
export default function ForeSightDemo() {
  const { state, dispatch } = useForeSight();
  const summary = summarize(state.ledger);
  const current = state.question ? answer(state.question, state.ledger) : null;
  const cited = new Set(current ? [...current.facts.flatMap((f) => f.refs)] : []);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Panel id="foresight-summary" title={`Cash summary: ${BUSINESS_NAME}`} className="lg:col-span-2">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Cash in hand', cedis(summary.cash)],
            ['Mobile Money', cedis(summary.momo)],
            ['Sales this week', cedis(summary.sales)],
            ['Owed by customers', cedis(summary.receivables.reduce((t, r) => t + r.owed, 0))],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md border p-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted-foreground">
          Recorded figures for one sample week, starting from {cedis(summary.opening)} across cash and Mobile Money.
        </p>
      </Panel>

      <Panel id="foresight-ledger" title="Ledger">
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Sample transactions</caption>
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Record
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Details
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {state.ledger.map((tx) => (
                <tr key={tx.id} id={`ledger-${tx.id}`} className={cn('scroll-mt-24 border-b last:border-0', cited.has(tx.id) && 'bg-accent')}>
                  <th scope="row" className="py-2 pr-3 align-top font-medium whitespace-nowrap">
                    {tx.id}
                    <span className="block font-normal text-muted-foreground">{day(tx.date)}</span>
                  </th>
                  <td className="py-2 pr-3 align-top">
                    {TX_LABELS[tx.type]}
                    {tx.account ? `, ${ACCOUNT_LABELS[tx.account]}` : ''}
                    {!SEED_LEDGER.includes(tx) && <span className="ml-2 text-xs text-primary">Added by you</span>}
                    <span className="block text-muted-foreground">
                      {tx.description}
                      {tx.customer ? ` (${tx.customer})` : ''}
                    </span>
                    {cited.has(tx.id) && <span className="sr-only">Cited in the answer.</span>}
                  </td>
                  <td className={cn('py-2 text-right align-top whitespace-nowrap tabular-nums', isOutflow(tx.type) && 'text-destructive')}>
                    {isOutflow(tx.type) ? '−' : ''}
                    {cedis(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel id="foresight-ask" title="Ask about the numbers">
        <p className="text-sm text-muted-foreground">
          Answers here are worked out in your browser from the ledger by a scripted analyst. The real product uses an AI model; this demo calls no AI
          service.
        </p>
        <div role="group" aria-label="Sample questions" className="mt-4 flex flex-col gap-2">
          {questions(state.ledger).map((q) => (
            <Button
              key={q.id}
              variant={state.question === q.id ? 'default' : 'outline'}
              aria-pressed={state.question === q.id}
              className="h-auto justify-start py-2 text-left whitespace-normal"
              onClick={() => dispatch({ type: 'ask', question: q.id })}
            >
              {q.text}
            </Button>
          ))}
        </div>
        {current && (
          <div aria-live="polite" className="mt-5 space-y-4" role="region" aria-label="Answer">
            <p className="font-medium">{current.headline}</p>
            {current.facts.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold">Recorded facts</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {current.facts.map((fact) => (
                    <li key={fact.text}>
                      {fact.text}
                      <Refs refs={fact.refs} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {current.estimates.length > 0 && (
              <div className="rounded-md border border-dashed p-3">
                <h3 className="text-sm font-semibold">Estimate, not a recorded figure</h3>
                {current.estimates.map((e) => (
                  <p key={e.text} className="mt-1 text-sm">
                    {e.text} <span className="text-muted-foreground">{e.basis}</span>
                  </p>
                ))}
              </div>
            )}
            {current.limits && <p className="text-sm text-muted-foreground">Note: {current.limits}</p>}
          </div>
        )}
      </Panel>

      <Panel id="foresight-record" title="Record a transaction" className="lg:col-span-2">
        <RecordTransactionForm onRecord={(tx) => dispatch({ type: 'record', tx })} />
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
