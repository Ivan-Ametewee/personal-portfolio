import type { ProjectStatus } from './projects.types';

/** Plain-language status shown to visitors; it describes the project's state, nothing more. */
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  CONCEPT: 'Concept',
  IN_PROGRESS: 'In progress',
  PROTOTYPE: 'Prototype',
  COMPLETED: 'Completed',
  MAINTENANCE: 'Maintained',
  ARCHIVED: 'Archived',
};
