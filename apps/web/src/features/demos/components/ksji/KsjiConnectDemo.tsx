import { CalendarClock, MessageSquare, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from 'cn';
import { DEMO_TODAY, MEMBERS, type MessageKind, SMS_SEGMENT_LENGTH, TEMPLATES, formatBirthday, formatDay, renderMessage } from '../../data/ksji';
import { useKsjiConnect } from '../../hooks/use-ksji';

const KINDS: MessageKind[] = ['birthday', 'payment'];
const cedis = (amount: number) => `GHS ${amount.toFixed(2)}`;

/** Simulated KSJI Connect member messaging workflow (default export for lazy loading). */
export default function KsjiConnectDemo() {
  const { state, dispatch, selected } = useKsjiConnect();

  return (
    <div className="grid grid-cols-1 gap-6">
      <section aria-labelledby="ksji-members" className="rounded-lg border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ksji-members" className="text-lg font-semibold">
            Member records
          </h2>
          <Button variant="outline" onClick={() => dispatch({ type: 'scheduledCheck' })}>
            <CalendarClock aria-hidden="true" />
            Run the scheduled daily check
          </Button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          The real workflow reads these from Airtable on a schedule. Demo date: {formatDay(DEMO_TODAY)}.
        </p>
        {state.lastCheck && (
          <p role="status" className="mt-3 text-sm font-medium">
            {state.lastCheck}
          </p>
        )}
        <div className="relative mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Fictional members</caption>
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="py-2 pr-4 font-medium">
                  Name
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Phone
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Birthday
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Last payment
                </th>
                <th scope="col" className="py-2 font-medium">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {MEMBERS.map((member) => (
                <tr key={member.id} className={cn('border-b last:border-0', state.selectedId === member.id && 'bg-accent')}>
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {member.fullName}
                  </th>
                  <td className="whitespace-nowrap py-2 pr-4 tabular-nums">{member.phone}</td>
                  <td className="py-2 pr-4">{formatBirthday(member.birthday)}</td>
                  <td className="py-2 pr-4">
                    {member.lastPayment ? `${cedis(member.lastPayment.amount)} on ${formatDay(member.lastPayment.date)}` : 'None'}
                  </td>
                  <td className="py-2 text-right">
                    <Button
                      size="sm"
                      variant={state.selectedId === member.id ? 'default' : 'outline'}
                      aria-pressed={state.selectedId === member.id}
                      onClick={() => dispatch({ type: 'select', memberId: member.id })}
                    >
                      Select<span className="sr-only"> {member.fullName}</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="ksji-preview" className="rounded-lg border bg-card p-5">
        <h2 id="ksji-preview" className="text-lg font-semibold">
          {selected ? `Messages for ${selected.fullName}` : 'Message templates'}
        </h2>
        {!selected && <p className="mt-1 text-sm text-muted-foreground">Select a member to fill in the templates and simulate sending.</p>}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {KINDS.map((kind) => {
            const text = selected ? renderMessage(kind, selected) : null;
            return (
              <article key={kind} aria-label={TEMPLATES[kind].label} className="flex flex-col rounded-md border p-4">
                <h3 className="font-medium">{TEMPLATES[kind].label}</h3>
                <p className="mt-2 text-sm text-muted-foreground">Template: {TEMPLATES[kind].text}</p>
                {selected && (
                  <div className="mt-3 flex flex-1 flex-col gap-3">
                    {text ? (
                      <>
                        <p className="rounded-md bg-muted p-3 text-sm">{text}</p>
                        <p className="text-xs text-muted-foreground">
                          {text.length} characters, {Math.ceil(text.length / SMS_SEGMENT_LENGTH)} SMS
                        </p>
                        <Button className="mt-auto self-start" onClick={() => dispatch({ type: 'send', memberId: selected.id, kind })}>
                          <MessageSquare aria-hidden="true" />
                          {kind === 'birthday' ? 'Simulate birthday message' : 'Simulate payment appreciation'}
                        </Button>
                      </>
                    ) : (
                      <p className="text-sm">No payment on record, so this message does not apply.</p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="ksji-history" className="rounded-lg border bg-card p-5">
        <h2 id="ksji-history" className="text-lg font-semibold">
          Message history
        </h2>
        {state.messages.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Simulated messages and their delivery status appear here. Nothing is sent to a phone.</p>
        ) : (
          <ol className="mt-3 divide-y text-sm">
            {[...state.messages].reverse().map((m) => (
              <li key={m.id} className="py-3">
                <p className="flex flex-wrap justify-between gap-x-3">
                  <span className="font-medium">
                    {TEMPLATES[m.kind].label} to {m.recipient}
                  </span>
                  <span className={m.status === 'delivered' ? 'text-primary' : 'text-muted-foreground'}>
                    {m.status === 'delivered' ? 'Delivered (simulated)' : 'Queued at the gateway'}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  {m.phone}, {m.trigger}
                </p>
                <p className="mt-1">{m.text}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div>
        <Button variant="outline" onClick={() => dispatch({ type: 'reset' })}>
          <RotateCcw aria-hidden="true" />
          Reset the demo
        </Button>
      </div>
    </div>
  );
}
