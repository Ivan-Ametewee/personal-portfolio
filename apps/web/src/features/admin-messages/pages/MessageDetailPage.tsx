import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ApiError } from '@/lib/api/api-error';
import { MessageStatusBadge } from '../components/MessageStatusBadge';
import { MessageStatusControls } from '../components/MessageStatusControls';
import { useMessage } from '../messages.api';
import { receivedAt } from './InboxPage';

export function MessageDetailPage() {
  const { id = '' } = useParams();
  const message = useMessage(id);
  const notFound = message.error instanceof ApiError && message.error.status === 404;

  return (
    <div className="max-w-3xl">
      <Link to="/admin/messages" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to messages
      </Link>

      <div className="mt-6">
        {message.isPending && <LoadingState label="Loading message…" />}
        {notFound && <ErrorState title="This message does not exist" error={message.error} />}
        {message.isError && !notFound && (
          <ErrorState title="The message could not be loaded" error={message.error} onRetry={() => void message.refetch()} />
        )}
        {message.data && (
          <article aria-labelledby="message-subject">
            <div className="flex flex-wrap items-center gap-3">
              <h1 id="message-subject" className="min-w-0 break-words text-2xl font-semibold">
                {message.data.subject}
              </h1>
              <MessageStatusBadge status={message.data.status} />
            </div>
            <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-muted-foreground">From</dt>
              <dd className="break-words">
                {message.data.fullName}{' '}
                <a href={`mailto:${encodeURIComponent(message.data.email)}`} className="underline underline-offset-4">
                  {message.data.email}
                </a>
              </dd>
              <dt className="text-muted-foreground">Received</dt>
              <dd>
                <time dateTime={message.data.createdAt}>{receivedAt.format(new Date(message.data.createdAt))}</time>
              </dd>
              {message.data.source && (
                <>
                  <dt className="text-muted-foreground">Source</dt>
                  <dd className="break-words">{message.data.source}</dd>
                </>
              )}
            </dl>
            <MessageStatusControls message={message.data} />
            <div className="mt-6 whitespace-pre-wrap break-words rounded-lg border bg-card p-5 leading-relaxed">{message.data.message}</div>
          </article>
        )}
      </div>
    </div>
  );
}
