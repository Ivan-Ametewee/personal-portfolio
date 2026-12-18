import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isRecordNotFound, isUniqueViolation } from '../../common/errors/prisma-errors.js';
import { fromDateOnly, toDateOnly } from '../../common/mapping/serialize.js';
import { decodeCursor, toPage } from '../../common/pagination/cursor.js';
import type { Collection } from '../../common/responses/api-response.js';
import { projectCursorSchema } from '../projects/projects.schema.js';
import {
  type AdminProjectDto,
  type AdminProjectListItemDto,
  toAdminProjectDto,
  toAdminProjectListItemDto,
} from './admin-projects.mapper.js';
import type { AdminProjectRecord, AdminProjectRepository } from './admin-projects.repository.js';
import {
  type CreateProjectInput,
  type ListAdminProjectsQuery,
  projectRuleViolations,
  type UpdateProjectInput,
} from './admin-projects.schema.js';
import { publishViolations } from './publish-rules.js';

export const PROJECT_NOT_FOUND_MESSAGE = 'Project not found.';
export const SLUG_CONFLICT_MESSAGE = 'A project with this slug already exists.';

export interface AdminProjectService {
  create(input: CreateProjectInput): Promise<AdminProjectDto>;
  update(id: string, input: UpdateProjectInput): Promise<AdminProjectDto>;
  /** Makes the project publicly visible after checking required public content. */
  publish(id: string): Promise<AdminProjectDto>;
  /** Hides the project from public endpoints; administrators can still manage it. */
  unpublish(id: string): Promise<AdminProjectDto>;
  /** Sets status ARCHIVED and unpublishes, keeping the project for administrators. */
  archive(id: string): Promise<AdminProjectDto>;
  delete(id: string): Promise<void>;
  getById(id: string): Promise<AdminProjectDto>;
  list(query: ListAdminProjectsQuery): Promise<Required<Collection<AdminProjectListItemDto>>>;
}

/** Converts validated date-only strings to Date values, leaving omitted fields omitted. */
function withDates<T extends { startDate?: string | null; endDate?: string | null }>({ startDate, endDate, ...rest }: T) {
  return {
    ...rest,
    ...(startDate !== undefined && { startDate: fromDateOnly(startDate) }),
    ...(endDate !== undefined && { endDate: fromDateOnly(endDate) }),
  };
}

/** Runs a project write, translating slug collisions and vanished rows into client errors. */
async function write(op: () => Promise<AdminProjectRecord>): Promise<AdminProjectDto> {
  try {
    return toAdminProjectDto(await op());
  } catch (err) {
    if (isUniqueViolation(err)) throw AppError.conflict(SLUG_CONFLICT_MESSAGE);
    if (isRecordNotFound(err)) throw AppError.notFound(PROJECT_NOT_FOUND_MESSAGE);
    throw err;
  }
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

  async function findOrThrow(id: string) {
    const project = await repository.findById(id);
    if (!project) throw AppError.notFound(PROJECT_NOT_FOUND_MESSAGE);
    return project;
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
        return write(() => repository.create({ ...withDates(input), ...(input.published && { publishedAt: now() }) }));
      });
    },

    async update(id, input) {
      return withDatabaseErrors(async () => {
        const current = await findOrThrow(id);
        await assertReferencesExist(input);
        // Cross-field rules apply to the resulting project, not just the supplied fields.
        const merged = {
          title: input.title ?? current.title,
          slug: input.slug ?? current.slug,
          shortDescription: input.shortDescription ?? current.shortDescription,
          categoryId: input.categoryId !== undefined ? input.categoryId : current.categoryId,
          status: input.status ?? current.status,
          contribution: input.contribution !== undefined ? input.contribution : current.contribution,
          demoType: input.demoType ?? current.demoType,
          demoPath: input.demoPath !== undefined ? input.demoPath : current.demoPath,
          startDate: input.startDate !== undefined ? input.startDate : toDateOnly(current.startDate),
          endDate: input.endDate !== undefined ? input.endDate : toDateOnly(current.endDate),
        };
        const ruleIssues = projectRuleViolations(merged);
        if (ruleIssues.length) throw AppError.validation(ruleIssues);
        if (current.published) {
          const issues = publishViolations(merged);
          if (issues.length) throw AppError.validation(issues, 'A published project must keep its required public content.');
        }
        return write(() => repository.update(id, withDates(input)));
      });
    },

    async publish(id) {
      return withDatabaseErrors(async () => {
        const current = await findOrThrow(id);
        const issues = publishViolations(current);
        if (issues.length) throw AppError.validation(issues, 'The project is not ready to be published.');
        if (current.published) return toAdminProjectDto(current);
        return write(() => repository.update(id, { published: true, publishedAt: now() }));
      });
    },

    async unpublish(id) {
      return withDatabaseErrors(async () => {
        const current = await findOrThrow(id);
        if (!current.published) return toAdminProjectDto(current);
        return write(() => repository.update(id, { published: false, publishedAt: null }));
      });
    },

    async archive(id) {
      return withDatabaseErrors(async () => {
        const current = await findOrThrow(id);
        if (current.status === 'ARCHIVED' && !current.published) return toAdminProjectDto(current);
        // Unpublishing too keeps the project editable: published projects may not be ARCHIVED.
        return write(() => repository.update(id, { status: 'ARCHIVED', published: false, publishedAt: null }));
      });
    },

    async delete(id) {
      await withDatabaseErrors(async () => {
        try {
          await repository.delete(id);
        } catch (err) {
          if (isRecordNotFound(err)) throw AppError.notFound(PROJECT_NOT_FOUND_MESSAGE);
          throw err;
        }
      });
    },

    async getById(id) {
      return toAdminProjectDto(await withDatabaseErrors(() => findOrThrow(id)));
    },

    async list({ limit, cursor, ...filters }) {
      const after = cursor ? decodeCursor(cursor, projectCursorSchema) : undefined;
      const rows = await withDatabaseErrors(() => repository.findMany(filters, limit, after));
      const page = toPage(rows, limit, (p) => ({ displayOrder: p.displayOrder, id: p.id }));
      return { ...page, items: page.items.map(toAdminProjectListItemDto) };
    },
  };
}
