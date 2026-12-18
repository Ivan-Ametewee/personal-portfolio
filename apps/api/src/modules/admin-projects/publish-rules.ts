import type { ErrorDetail } from '../../common/errors/app-error.js';
import type { ProjectStatus } from '../../generated/prisma/client.js';

/** Fields a project must have before it may be shown publicly (api-specification.md §8.9). */
export interface PublishableFields {
  title: string;
  slug: string;
  shortDescription: string;
  categoryId: string | null;
  status: ProjectStatus;
  contribution: string | null;
}

export function publishViolations(p: PublishableFields): ErrorDetail[] {
  const issues: ErrorDetail[] = [];
  if (!p.title.trim()) issues.push({ field: 'title', message: 'A title is required to publish.' });
  if (!p.slug.trim()) issues.push({ field: 'slug', message: 'A slug is required to publish.' });
  if (!p.shortDescription.trim()) issues.push({ field: 'shortDescription', message: 'A short description is required to publish.' });
  if (!p.categoryId) issues.push({ field: 'categoryId', message: 'A category is required to publish.' });
  if (!p.contribution?.trim()) issues.push({ field: 'contribution', message: 'A contribution description is required to publish.' });
  if (p.status === 'ARCHIVED') issues.push({ field: 'status', message: 'Archived projects cannot be published.' });
  return issues;
}
