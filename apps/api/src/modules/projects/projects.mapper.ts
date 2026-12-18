import { toDateOnly } from '../../common/mapping/serialize.js';
import type { MediaAsset, ProjectStatus } from '../../generated/prisma/client.js';
import type { ProjectSummaryRecord } from './projects.repository.js';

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
