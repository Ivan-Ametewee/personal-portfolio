import { CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api/api-error';

/** A message that is safe and useful to show for any failure, without leaking internals. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return navigator.onLine === false
        ? 'You are offline, and this content has not been saved for offline reading. Reconnect and try again.'
        : 'Check your internet connection and try again.';
    }
    if (error.status >= 500) return 'The server had a problem. Please try again shortly.';
    if (error.status === 404) return 'This content could not be found.';
    // 4xx messages from the API are written for end users.
    return error.message;
  }
  return 'Something unexpected happened. Please try again.';
}

type ErrorStateProps = {
  title?: string;
  error?: unknown;
  onRetry?: () => void;
};

export function ErrorState({ title = 'This content could not be loaded', error, onRetry }: ErrorStateProps) {
  const requestId = error instanceof ApiError ? error.requestId : undefined;
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center">
      <CircleAlert aria-hidden="true" className="size-6 text-destructive" />
      <p className="font-medium">{title}</p>
      {error !== undefined && <p className="max-w-reading text-sm text-muted-foreground">{describeError(error)}</p>}
      {requestId && <p className="text-xs text-muted-foreground">Reference: {requestId}</p>}
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="mt-2">
          Try again
        </Button>
      )}
    </div>
  );
}
