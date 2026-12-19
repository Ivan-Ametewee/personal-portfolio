import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { cn } from 'cn';
import { formatCedis } from '../../data/regipay';
import { priceOf, useRegiPay } from '../../hooks/use-regipay';
import { DetailsStep } from './DetailsStep';
import { TicketStep } from './TicketStep';

const STEPS = [
  { id: 'details', label: 'Details' },
  { id: 'ticket', label: 'Ticket' },
  { id: 'review', label: 'Review and pay' },
  { id: 'result', label: 'Confirmation' },
] as const;

/** Simulated RegiPay registration and payment workflow (default export for lazy loading). */
export default function RegiPayDemo() {
  const { state, dispatch } = useRegiPay();
  const stepIndex = STEPS.findIndex((s) => s.id === (state.step === 'verifying' ? 'review' : state.step));
  const { event, ticket, amount } = priceOf(state.selection);
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to the new step's heading so keyboard and screen reader users follow along.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (state.step !== 'verifying') heading.current?.focus();
  }, [state.step]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section aria-labelledby="regipay-step" className="rounded-lg border bg-card p-5 sm:p-6">
        <ol aria-label="Registration progress" className="mb-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {STEPS.map((s, i) => (
            <li
              key={s.id}
              aria-current={i === stepIndex ? 'step' : undefined}
              className={cn(i === stepIndex ? 'font-semibold text-foreground' : 'text-muted-foreground')}
            >
              {i + 1}. {s.label}
            </li>
          ))}
        </ol>
        <h2 id="regipay-step" ref={heading} tabIndex={-1} className="mb-4 text-xl font-semibold focus:outline-none">
          {STEPS[stepIndex]!.label}
        </h2>

        {state.step === 'details' && <DetailsStep defaultValues={state.attendee} onNext={(attendee) => dispatch({ type: 'details', attendee })} />}
        {state.step === 'ticket' && (
          <TicketStep
            initial={state.selection}
            onBack={() => dispatch({ type: 'back' })}
            onNext={(selection) => dispatch({ type: 'ticket', selection })}
          />
        )}
        {state.step === 'review' && state.attendee && (
          <div className="space-y-5">
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-muted-foreground">Attendee</dt>
              <dd>
                {state.attendee.fullName}, {state.attendee.email}
              </dd>
              <dt className="text-muted-foreground">Event</dt>
              <dd>{event.name}</dd>
              <dt className="text-muted-foreground">Ticket</dt>
              <dd>
                {state.selection.quantity} × {ticket.name} at {formatCedis(ticket.price)}
              </dd>
              <dt className="text-muted-foreground">Amount due</dt>
              <dd className="text-lg font-semibold tabular-nums">{formatCedis(amount)}</dd>
            </dl>
            <p className="text-sm text-muted-foreground">
              In the real app this step opens Paystack checkout. Here you choose the payment result to see how each case is handled.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => dispatch({ type: 'pay', outcome: 'success' })}>Simulate successful payment</Button>
              <Button variant="outline" onClick={() => dispatch({ type: 'pay', outcome: 'failure' })}>
                Simulate failed payment
              </Button>
              <Button variant="ghost" onClick={() => dispatch({ type: 'back' })}>
                Back
              </Button>
            </div>
          </div>
        )}
        {state.step === 'verifying' && <LoadingState label="Verifying the simulated payment…" />}
        {state.step === 'result' &&
          (state.lastRegistration ? (
            <div role="status" className="space-y-3">
              <p className="flex items-center gap-2 text-lg font-semibold">
                <CheckCircle2 aria-hidden="true" className="size-5 text-primary" />
                Payment verified. Registration confirmed.
              </p>
              <p>
                Reference <strong className="tabular-nums">{state.lastRegistration.reference}</strong> for {state.lastRegistration.fullName},{' '}
                {formatCedis(state.lastRegistration.amount)} paid. It now appears in the organizer view.
              </p>
            </div>
          ) : (
            <div role="alert" className="space-y-3">
              <p className="flex items-center gap-2 text-lg font-semibold">
                <XCircle aria-hidden="true" className="size-5 text-destructive" />
                Payment failed. No registration was created.
              </p>
              <p>Registration is only created after a payment is verified, so nothing is recorded for this attempt.</p>
              <Button onClick={() => dispatch({ type: 'retry' })}>Try the payment again</Button>
            </div>
          ))}
      </section>

      <section aria-labelledby="regipay-admin" className="rounded-lg border p-5 sm:p-6">
        <h2 id="regipay-admin" className="text-xl font-semibold">
          Organizer view: paid participants
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">What the RegiPay admin dashboard shows. Only verified payments appear.</p>
        <ul className="mt-4 divide-y text-sm">
          {state.registrations.map((r) => (
            <li key={r.reference} className="py-3">
              <p className="flex flex-wrap justify-between gap-x-3">
                <span className="font-medium">{r.fullName}</span>
                <span className="tabular-nums">{formatCedis(r.amount)}</span>
              </p>
              <p className="text-muted-foreground">
                {r.reference}, {r.quantity} × {r.ticketName}, {r.eventName}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="lg:col-span-2">
        <Button variant="outline" onClick={() => dispatch({ type: 'reset' })}>
          <RotateCcw aria-hidden="true" />
          Reset the demo
        </Button>
      </div>
    </div>
  );
}
