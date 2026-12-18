import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { decodeCursor, toPage } from '../../common/pagination/cursor.js';
import type { Collection } from '../../common/responses/api-response.js';
import { type MediaUrlResolver, type ProjectSummaryDto, toProjectSummaryDto } from './projects.mapper.js';
import type { ProjectRepository } from './projects.repository.js';
import { type ListProjectsQuery, projectCursorSchema } from './projects.schema.js';

export interface ProjectService {
  listPublished(query: ListProjectsQuery): Promise<Required<Collection<ProjectSummaryDto>>>;
  listFeatured(): Promise<ProjectSummaryDto[]>;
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
  };
}
