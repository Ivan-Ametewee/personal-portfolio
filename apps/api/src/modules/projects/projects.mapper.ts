import { toDateOnly, toIsoTimestamp, toStringArray } from '../../common/mapping/serialize.js';
import type { DemoType, MediaAsset, ProjectStatus, ProjectType, TechnologyCategory } from '../../generated/prisma/client.js';
import type { ProjectDetailRecord, ProjectSummaryRecord } from './projects.repository.js';

/** Resolves a stored media object (bucket + path) to a URL clients can load. */
export type MediaUrlResolver = (asset: Pick<MediaAsset, 'bucket' | 'storagePath'>) => string;

export interface ImageDto {
  url: string;
  altText: string | null;
}

export interface ProjectSummaryDto {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  category: { name: string; slug: string } | null;
  status: ProjectStatus;
  featured: boolean;
  coverImage: ImageDto | null;
  technologies: { name: string; slug: string }[];
  startDate: string | null;
  endDate: string | null;
}

/** Catalogue card representation. Publication flags, ordering and audit fields are omitted. */
export function toProjectSummaryDto(project: ProjectSummaryRecord, resolveUrl: MediaUrlResolver): ProjectSummaryDto {
  const cover = project.mediaAssets[0];
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    shortDescription: project.shortDescription,
    category: project.category ? { name: project.category.name, slug: project.category.slug } : null,
    status: project.status,
    featured: project.featured,
    coverImage: cover ? { url: resolveUrl(cover), altText: cover.altText } : null,
    technologies: project.technologies.map(({ technology }) => ({ name: technology.name, slug: technology.slug })),
    startDate: toDateOnly(project.startDate),
    endDate: toDateOnly(project.endDate),
  };
}

export interface ProjectDetailDto extends Omit<ProjectSummaryDto, 'coverImage' | 'technologies'> {
  overview: string;
  problemStatement: string | null;
  objectives: string[];
  solution: string | null;
  contribution: string | null;
  architecture: string | null;
  implementationDetails: string | null;
  challenges: string[];
  lessonsLearned: string[];
  projectType: ProjectType;
  technologies: { name: string; slug: string; category: TechnologyCategory }[];
  features: { title: string; description: string; displayOrder: number }[];
  media: (ImageDto & { caption: string | null })[];
  demo: { enabled: true; type: Exclude<DemoType, 'NONE'>; path: string | null } | null;
  repositoryUrl: string | null;
  liveUrl: string | null;
  publishedAt: string | null;
}

/** Case-study representation. Publication flags, ordering and audit fields are omitted. */
export function toProjectDetailDto(project: ProjectDetailRecord, resolveUrl: MediaUrlResolver): ProjectDetailDto {
  const { coverImage: _cover, technologies: _techs, ...summary } = toProjectSummaryDto(project, resolveUrl);
  return {
    ...summary,
    overview: project.overview,
    problemStatement: project.problemStatement,
    objectives: toStringArray(project.objectives),
    solution: project.solution,
    contribution: project.contribution,
    architecture: project.architecture,
    implementationDetails: project.implementationDetails,
    challenges: toStringArray(project.challenges),
    lessonsLearned: toStringArray(project.lessonsLearned),
    projectType: project.projectType,
    technologies: project.technologies.map(({ technology }) => ({
      name: technology.name,
      slug: technology.slug,
      category: technology.category,
    })),
    features: project.features.map((f) => ({ title: f.title, description: f.description, displayOrder: f.displayOrder })),
    media: project.mediaAssets.map((m) => ({ url: resolveUrl(m), altText: m.altText, caption: m.caption })),
    // Never advertise a demo for projects without one.
    demo: project.demoType === 'NONE' ? null : { enabled: true, type: project.demoType, path: project.demoPath },
    repositoryUrl: project.repositoryUrl,
    liveUrl: project.liveUrl,
    publishedAt: toIsoTimestamp(project.publishedAt),
  };
}
