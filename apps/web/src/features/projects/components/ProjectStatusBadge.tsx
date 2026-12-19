import { PROJECT_STATUS_LABELS } from '../project-status';
import type { ProjectStatus } from '../projects.types';

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex items-center rounded-full border border-input px-2.5 py-0.5 text-xs font-medium text-foreground">
      <span className="sr-only">Status: </span>
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}
