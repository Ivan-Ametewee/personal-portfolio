import { toDateOnly, toIsoTimestamp, toStringArray } from '../../common/mapping/serialize.js';
import type { DemoType, ProjectStatus, ProjectType, TechnologyCategory } from '../../generated/prisma/client.js';
import type { AdminProjectListRecord, AdminProjectRecord } from './admin-projects.repository.js';

/** Full editable representation for administrators, including publication and audit fields. */
export interface AdminProjectDto {
  id: string;
  title: string;
  slug: string;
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
  category: { id: string; name: string; slug: string } | null;
  status: ProjectStatus;
  projectType: ProjectType;
  demoType: DemoType;
  demoPath: string | null;
  repositoryUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  startDate: string | null;
  endDate: string | null;
  technologies: { id: string; name: string; slug: string; category: TechnologyCategory }[];
  features: { id: string; title: string; description: string; displayOrder: number }[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function toAdminProjectDto(p: AdminProjectRecord): AdminProjectDto {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    shortDescription: p.shortDescription,
    overview: p.overview,
    problemStatement: p.problemStatement,
    objectives: toStringArray(p.objectives),
    solution: p.solution,
    contribution: p.contribution,
    architecture: p.architecture,
    implementationDetails: p.implementationDetails,
    challenges: toStringArray(p.challenges),
    lessonsLearned: toStringArray(p.lessonsLearned),
    category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug } : null,
    status: p.status,
    projectType: p.projectType,
    demoType: p.demoType,
    demoPath: p.demoPath,
    repositoryUrl: p.repositoryUrl,
    liveUrl: p.liveUrl,
    featured: p.featured,
    published: p.published,
    displayOrder: p.displayOrder,
    startDate: toDateOnly(p.startDate),
    endDate: toDateOnly(p.endDate),
    technologies: p.technologies.map(({ technology: t }) => ({ id: t.id, name: t.name, slug: t.slug, category: t.category })),
    features: p.features.map((f) => ({ id: f.id, title: f.title, description: f.description, displayOrder: f.displayOrder })),
    publishedAt: toIsoTimestamp(p.publishedAt),
    createdAt: toIsoTimestamp(p.createdAt),
    updatedAt: toIsoTimestamp(p.updatedAt),
  };
}

/** Row in the administrative project table. */
export interface AdminProjectListItemDto {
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
}

export function toAdminProjectListItemDto(p: AdminProjectListRecord): AdminProjectListItemDto {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    shortDescription: p.shortDescription,
    category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug } : null,
    status: p.status,
    projectType: p.projectType,
    featured: p.featured,
    published: p.published,
    displayOrder: p.displayOrder,
    publishedAt: toIsoTimestamp(p.publishedAt),
    updatedAt: toIsoTimestamp(p.updatedAt),
  };
}
