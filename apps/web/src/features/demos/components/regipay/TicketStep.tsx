import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { EVENTS, MAX_QUANTITY, formatCedis, formatEventDate } from '../../data/regipay';
import { type Selection, priceOf } from '../../hooks/use-regipay';

export function TicketStep({ initial, onBack, onNext }: { initial: Selection; onBack: () => void; onNext: (selection: Selection) => void }) {
  const [selection, setSelection] = useState(initial);
  const { event, amount } = priceOf(selection);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onNext(selection);
      }}
      className="space-y-5"
    >
      <div className="space-y-2">
        <Label htmlFor="regipay-event">Event</Label>
        <NativeSelect
          id="regipay-event"
          value={selection.eventId}
          onChange={(e) => {
            const next = EVENTS.find((ev) => ev.id === e.target.value)!;
            setSelection({ eventId: next.id, ticketId: next.tickets[0]!.id, quantity: selection.quantity });
          }}
        >
          {EVENTS.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.name}
            </option>
          ))}
        </NativeSelect>
        <p className="text-sm text-muted-foreground">
          {formatEventDate(event.date)}, {event.venue}
        </p>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Ticket</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {event.tickets.map((ticket) => (
            <label
              key={ticket.id}
              className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm has-checked:border-primary has-checked:bg-accent"
            >
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  name="regipay-ticket"
                  value={ticket.id}
                  checked={selection.ticketId === ticket.id}
                  onChange={() => setSelection({ ...selection, ticketId: ticket.id })}
                  className="size-4 accent-primary"
                />
                {ticket.name}
              </span>
              <span className="tabular-nums">{formatCedis(ticket.price)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="max-w-40 space-y-2">
        <Label htmlFor="regipay-quantity">Quantity</Label>
        <NativeSelect
          id="regipay-quantity"
          value={selection.quantity}
          onChange={(e) => setSelection({ ...selection, quantity: Number(e.target.value) })}
        >
          {Array.from({ length: MAX_QUANTITY }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </NativeSelect>
      </div>
      <p className="text-lg" aria-live="polite">
        Total: <strong className="tabular-nums">{formatCedis(amount)}</strong>
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit">Review order</Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>
    </form>
  );
}
