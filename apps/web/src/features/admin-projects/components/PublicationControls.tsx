import { useState } from 'react';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api/api-error';
import { type ProjectAction, useProjectAction } from '../admin-projects.api';
import type { AdminProject } from '../admin-projects.types';

/** Messages to show for a failed action: the API's per-field reasons when it gives them. */
function failureReasons(error: unknown): string[] {
  if (error instanceof ApiError && Array.isArray(error.details)) {
    const messages = error.details.map((detail) => (detail as { message?: unknown }).message).filter((m): m is string => typeof m === 'string');
    if (messages.length > 0) return messages;
  }
  return [describeError(error)];
}

const FAILURE_TITLES: Record<ProjectAction, string> = {
  publish: 'The project was not published.',
  unpublish: 'The project was not unpublished.',
  archive: 'The project was not archived.',
};

export function PublicationControls({ project }: { project: AdminProject }) {
  const action = useProjectAction(project.id);
  const [confirmingArchive, setConfirmingArchive] = useState(false);
  const archived = project.status === 'ARCHIVED';
  const next = project.published ? 'unpublish' : 'publish';

  const state = archived
    ? 'Archived: hidden from visitors. Change the status to publish it again.'
    : project.published
      ? 'Published: visible in the public catalogue.'
      : 'Draft: hidden from visitors.';

  return (
    <section aria-labelledby="publication-heading" className="rounded-lg border bg-card p-4">
      <h2 id="publication-heading" className="text-sm font-semibold">
        Publication
      </h2>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {state}
        </p>
        <div className="flex flex-wrap gap-2">
          {!archived && (
            <Button variant={project.published ? 'outline' : 'default'} size="sm" disabled={action.isPending} onClick={() => action.mutate(next)}>
              {action.isPending && action.variables !== 'archive' ? 'Saving…' : project.published ? 'Unpublish' : 'Publish'}
            </Button>
          )}
          {!archived && !confirmingArchive && (
            <Button variant="outline" size="sm" disabled={action.isPending} onClick={() => setConfirmingArchive(true)}>
              Archive
            </Button>
          )}
        </div>
      </div>
      {confirmingArchive && !archived && (
        <div role="group" aria-label="Confirm archiving" className="mt-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
          <p>Archive this project? It will be unpublished and removed from the public catalogue. You can still edit it here.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="destructive"
              size="sm"
              disabled={action.isPending}
              onClick={() => action.mutate('archive', { onSettled: () => setConfirmingArchive(false) })}
            >
              {action.isPending ? 'Archiving…' : 'Archive project'}
            </Button>
            <Button variant="ghost" size="sm" disabled={action.isPending} onClick={() => setConfirmingArchive(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {action.isError && action.variables && (
        <div role="alert" className="mt-3 text-sm">
          <p className="font-medium text-destructive">{FAILURE_TITLES[action.variables]}</p>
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
