import type { ProjectStatus, ProjectType } from '@/features/projects/projects.types';

/** Row of GET /admin/projects: published and draft projects alike. */
export type AdminProjectListItem = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  category: { id: string; name: string; slug: string } | null;
  status: ProjectStatus;
  projectType: ProjectType;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  publishedAt: string | null;
  updatedAt: string;
};
