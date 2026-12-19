import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api/api-error';
import { useProjectAction } from '../admin-projects.api';
import type { AdminProject } from '../admin-projects.types';

/** Messages to show for a failed action: the API's per-field reasons when it gives them. */
function failureReasons(error: unknown): string[] {
  if (error instanceof ApiError && Array.isArray(error.details)) {
    const messages = error.details.map((detail) => (detail as { message?: unknown }).message).filter((m): m is string => typeof m === 'string');
    if (messages.length > 0) return messages;
  }
  return [describeError(error)];
}

export function PublicationControls({ project }: { project: AdminProject }) {
  const action = useProjectAction(project.id);
  const next = project.published ? 'unpublish' : 'publish';

  return (
    <section aria-labelledby="publication-heading" className="rounded-lg border bg-card p-4">
      <h2 id="publication-heading" className="text-sm font-semibold">
        Publication
      </h2>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {project.published ? 'Published: visible in the public catalogue.' : 'Draft: hidden from visitors.'}
        </p>
        <Button variant={project.published ? 'outline' : 'default'} size="sm" disabled={action.isPending} onClick={() => action.mutate(next)}>
          {action.isPending ? 'Saving…' : project.published ? 'Unpublish' : 'Publish'}
        </Button>
      </div>
      {action.isError && (
        <div role="alert" className="mt-3 text-sm">
          <p className="font-medium text-destructive">{next === 'publish' ? 'The project was not published.' : 'The project was not unpublished.'}</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            {failureReasons(action.error).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
