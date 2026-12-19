import type { ProjectStatus, ProjectType, TechnologyCategory } from './projects.types';

/** Plain-language status shown to visitors; it describes the project's state, nothing more. */
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  CONCEPT: 'Concept',
  IN_PROGRESS: 'In progress',
  PROTOTYPE: 'Prototype',
  COMPLETED: 'Completed',
  MAINTENANCE: 'Maintained',
  ARCHIVED: 'Archived',
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  PERSONAL: 'Personal project',
  ACADEMIC: 'Academic project',
  PROFESSIONAL: 'Professional work',
  CLIENT: 'Client project',
  EXPERIMENTAL: 'Experiment',
};

export const TECHNOLOGY_CATEGORY_LABELS: Record<TechnologyCategory, string> = {
  PROGRAMMING_LANGUAGE: 'Languages',
  FRONTEND: 'Frontend',
  BACKEND: 'Backend',
  DATABASE: 'Databases',
  MOBILE: 'Mobile',
  NETWORKING: 'Networking',
  EMBEDDED_SYSTEMS: 'Embedded systems',
  CLOUD_INFRASTRUCTURE: 'Cloud and infrastructure',
  MONITORING: 'Monitoring',
  DEVELOPMENT_TOOLS: 'Tools',
  AI_DATA: 'AI and data',
  PAYMENT_INTEGRATION: 'Payments',
  OTHER: 'Other',
};
