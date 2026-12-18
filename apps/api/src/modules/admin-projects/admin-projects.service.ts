import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isUniqueViolation } from '../../common/errors/prisma-errors.js';
import { fromDateOnly } from '../../common/mapping/serialize.js';
import { decodeCursor, toPage } from '../../common/pagination/cursor.js';
import type { Collection } from '../../common/responses/api-response.js';
import { projectCursorSchema } from '../projects/projects.schema.js';
import {
  type AdminProjectDto,
  type AdminProjectListItemDto,
  toAdminProjectDto,
  toAdminProjectListItemDto,
} from './admin-projects.mapper.js';
import type { AdminProjectRepository, ProjectWriteData } from './admin-projects.repository.js';
import type { CreateProjectInput, ListAdminProjectsQuery } from './admin-projects.schema.js';
import { publishViolations } from './publish-rules.js';

export const PROJECT_NOT_FOUND_MESSAGE = 'Project not found.';
export const SLUG_CONFLICT_MESSAGE = 'A project with this slug already exists.';

export interface AdminProjectService {
  create(input: CreateProjectInput): Promise<AdminProjectDto>;
  getById(id: string): Promise<AdminProjectDto>;
  list(query: ListAdminProjectsQuery): Promise<Required<Collection<AdminProjectListItemDto>>>;
}

export function createAdminProjectService(repository: AdminProjectRepository, now = () => new Date()): AdminProjectService {
  /** Rejects references to categories or technologies that do not exist. */
  async function assertReferencesExist(input: { categoryId?: string | null; technologyIds?: string[] }) {
    if (input.categoryId && !(await repository.categoryExists(input.categoryId))) {
      throw AppError.validation([{ field: 'categoryId', message: 'Category does not exist.' }]);
    }
    if (input.technologyIds?.length) {
      const found = new Set(await repository.findExistingTechnologyIds(input.technologyIds));
      const missing = input.technologyIds.filter((id) => !found.has(id));
      if (missing.length) {
        throw AppError.validation([{ field: 'technologyIds', message: `Unknown technology IDs: ${missing.join(', ')}.` }]);
      }
    }
  }

  return {
    async create(input) {
      return withDatabaseErrors(async () => {
        await assertReferencesExist(input);
        if (input.published) {
          const issues = publishViolations({
            ...input,
            categoryId: input.categoryId ?? null,
            status: input.status ?? 'IN_PROGRESS',
            contribution: input.contribution ?? null,
          });
          if (issues.length) throw AppError.validation(issues, 'The project is not ready to be published.');
        }
        const { startDate, endDate, ...rest } = input;
        const data: ProjectWriteData = {
          ...rest,
          ...(startDate !== undefined && { startDate: fromDateOnly(startDate) }),
          ...(endDate !== undefined && { endDate: fromDateOnly(endDate) }),
          ...(input.published && { publishedAt: now() }),
        };
        try {
          return toAdminProjectDto(await repository.create(data));
        } catch (err) {
          if (isUniqueViolation(err)) throw AppError.conflict(SLUG_CONFLICT_MESSAGE);
          throw err;
        }
      });
    },

    async getById(id) {
      const project = await withDatabaseErrors(() => repository.findById(id));
      if (!project) throw AppError.notFound(PROJECT_NOT_FOUND_MESSAGE);
      return toAdminProjectDto(project);
    },

    async list({ limit, cursor, ...filters }) {
      const after = cursor ? decodeCursor(cursor, projectCursorSchema) : undefined;
      const rows = await withDatabaseErrors(() => repository.findMany(filters, limit, after));
      const page = toPage(rows, limit, (p) => ({ displayOrder: p.displayOrder, id: p.id }));
      return { ...page, items: page.items.map(toAdminProjectListItemDto) };
    },
  };
}
