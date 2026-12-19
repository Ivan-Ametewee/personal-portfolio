import { useState } from 'react';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { useUpdateMessageStatus } from '../messages.api';
import type { ContactMessage, MessageStatus } from '../messages.types';

const ACTIONS: { status: MessageStatus; label: string; done: string }[] = [
  { status: 'READ', label: 'Mark as read', done: 'Marked as read.' },
  { status: 'REPLIED', label: 'Mark as replied', done: 'Marked as replied.' },
  { status: 'ARCHIVED', label: 'Archive', done: 'Archived.' },
];

/** Status actions for one message; the action matching the current status is hidden. */
export function MessageStatusControls({ message }: { message: ContactMessage }) {
  const update = useUpdateMessageStatus(message.id);
  const [notice, setNotice] = useState('');

  return (
    <div className="mt-6 space-y-3">
      <div role="group" aria-label="Message status" className="flex flex-wrap gap-2">
        {ACTIONS.filter((action) => action.status !== message.status).map((action) => (
          <Button
            key={action.status}
            variant={action.status === 'ARCHIVED' ? 'ghost' : 'outline'}
            size="sm"
            disabled={update.isPending}
            onClick={() => {
              setNotice('');
              update.mutate(action.status, { onSuccess: () => setNotice(action.done) });
            }}
          >
            {update.isPending && update.variables === action.status ? 'Saving…' : action.label}
          </Button>
        ))}
      </div>
      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}
      {update.isError && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
          The status was not changed. {describeError(update.error)}
        </p>
      )}
    </div>
  );
}
