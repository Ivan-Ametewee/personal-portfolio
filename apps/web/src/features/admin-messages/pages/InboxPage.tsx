import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { cn } from 'cn';
import { MessageStatusBadge } from '../components/MessageStatusBadge';
import { useMessages } from '../messages.api';
import { MESSAGE_STATUS_LABELS, MESSAGE_STATUSES, type MessageStatus, isMessageStatus } from '../messages.types';

export const receivedAt = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

const FILTERS: { label: string; status?: MessageStatus }[] = [
  { label: 'All' },
  ...MESSAGE_STATUSES.map((status) => ({ label: MESSAGE_STATUS_LABELS[status], status })),
];

export function InboxPage() {
  const [params] = useSearchParams();
  const raw = params.get('status');
  const status = isMessageStatus(raw) ? raw : undefined;
  const messages = useMessages(status);

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-semibold">Messages</h1>

      <nav aria-label="Filter by status" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => {
            const active = filter.status === status;
            return (
              <li key={filter.label}>
                <Link
                  to={filter.status ? `?status=${filter.status}` : '.'}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex rounded-full border px-3 py-1 text-sm',
                    active ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:bg-accent',
                  )}
                >
                  {filter.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-6">
        {messages.isPending && <LoadingState label="Loading messages…" />}
        {messages.isError && !messages.data && (
          <ErrorState title="Messages could not be loaded" error={messages.error} onRetry={() => void messages.refetch()} />
        )}
        {messages.data?.length === 0 && (
          <EmptyState
            title={status ? `No ${MESSAGE_STATUS_LABELS[status].toLowerCase()} messages` : 'No messages yet'}
            description={status ? 'Choose another status to see other messages.' : 'Messages sent through the contact form appear here.'}
          />
        )}
        {messages.data && messages.data.length > 0 && (
          <ul className="divide-y rounded-lg border">
            {messages.data.map((message) => {
              const unread = message.status === 'UNREAD';
              return (
                <li key={message.id} className={cn('relative p-4 hover:bg-accent/50', unread && 'bg-accent/30')}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className={cn('text-sm', unread ? 'font-semibold' : 'text-muted-foreground')}>{message.fullName}</p>
                    <time dateTime={message.createdAt} className="text-xs text-muted-foreground tabular-nums">
                      {receivedAt.format(new Date(message.createdAt))}
                    </time>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <h2 className={cn('min-w-0 break-words', unread ? 'font-semibold' : 'font-medium')}>
                      <Link to={`/admin/messages/${message.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                        {message.subject}
                      </Link>
                    </h2>
                    <MessageStatusBadge status={message.status} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{message.message}</p>
                </li>
              );
            })}
          </ul>
        )}
        {messages.hasNextPage && (
          <div className="mt-6">
            <Button variant="outline" onClick={() => void messages.fetchNextPage()} disabled={messages.isFetchingNextPage}>
              {messages.isFetchingNextPage ? 'Loading…' : 'Load more messages'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
