import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { decodeCursor, toPage } from '../../common/pagination/cursor.js';
import type { Collection } from '../../common/responses/api-response.js';
import {
  type MediaUrlResolver,
  type ProjectDetailDto,
  type ProjectSummaryDto,
  toProjectDetailDto,
  toProjectSummaryDto,
} from './projects.mapper.js';
import type { ProjectRepository } from './projects.repository.js';
import { type ListProjectsQuery, projectCursorSchema } from './projects.schema.js';

export interface ProjectService {
  listPublished(query: ListProjectsQuery): Promise<Required<Collection<ProjectSummaryDto>>>;
  listFeatured(): Promise<ProjectSummaryDto[]>;
  getPublishedBySlug(slug: string): Promise<ProjectDetailDto>;
}

export function createProjectService(repository: ProjectRepository, resolveUrl: MediaUrlResolver): ProjectService {
  return {
    async listPublished({ limit, cursor, ...filters }) {
      const after = cursor ? decodeCursor(cursor, projectCursorSchema) : undefined;
      const rows = await withDatabaseErrors(() => repository.findPublished(filters, limit, after));
      const page = toPage(rows, limit, (p) => ({ displayOrder: p.displayOrder, id: p.id }));
      return { ...page, items: page.items.map((p) => toProjectSummaryDto(p, resolveUrl)) };
    },

    async listFeatured() {
      const rows = await withDatabaseErrors(() => repository.findFeatured());
      return rows.map((p) => toProjectSummaryDto(p, resolveUrl));
    },

    async getPublishedBySlug(slug) {
      const project = await withDatabaseErrors(() => repository.findPublishedBySlug(slug));
      // Unpublished and archived projects are indistinguishable from missing ones.
      if (!project) throw AppError.notFound('Project not found.');
      return toProjectDetailDto(project, resolveUrl);
    },
  };
}
