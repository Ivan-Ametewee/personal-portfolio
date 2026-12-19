import { cn } from 'cn';
import { MESSAGE_STATUS_LABELS, type MessageStatus } from '../messages.types';

export function MessageStatusBadge({ status }: { status: MessageStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        status === 'UNREAD' ? 'border-primary bg-primary text-primary-foreground' : 'border-input text-foreground',
      )}
    >
      <span className="sr-only">Status: </span>
      {MESSAGE_STATUS_LABELS[status]}
    </span>
  );
}
