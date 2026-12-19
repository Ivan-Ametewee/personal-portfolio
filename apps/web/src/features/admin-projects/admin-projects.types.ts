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

/** GET /admin/projects/:id. */
export type AdminProject = Omit<AdminProjectListItem, 'shortDescription'> & {
  shortDescription: string;
  overview: string;
  problemStatement: string | null;
  objectives: string[];
  solution: string | null;
  contribution: string | null;
  architecture: string | null;
  implementationDetails: string | null;
  challenges: string[];
  lessonsLearned: string[];
  demoType: 'INTERACTIVE' | 'VIDEO' | 'SCREENSHOTS' | 'NONE';
  demoPath: string | null;
  repositoryUrl: string | null;
  liveUrl: string | null;
  startDate: string | null;
  endDate: string | null;
  technologies: { id: string; name: string; slug: string }[];
  features: { id: string; title: string; description: string; displayOrder: number }[];
  createdAt: string;
};
