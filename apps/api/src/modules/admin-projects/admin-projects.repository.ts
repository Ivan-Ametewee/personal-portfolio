import type { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';
import { CATALOGUE_ORDER, type ProjectCursor, type ProjectFilters, projectListConditions } from '../projects/projects.repository.js';

export const adminProjectInclude = {
  category: true,
  technologies: { include: { technology: true }, orderBy: [{ displayOrder: 'asc' }, { technologyId: 'asc' }] },
  features: { orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }] },
} satisfies Prisma.ProjectInclude;

export type AdminProjectRecord = Prisma.ProjectGetPayload<{ include: typeof adminProjectInclude }>;

const listInclude = { category: true } satisfies Prisma.ProjectInclude;
export type AdminProjectListRecord = Prisma.ProjectGetPayload<{ include: typeof listInclude }>;

export interface AdminProjectFilters extends ProjectFilters {
  published?: boolean;
}

export type ProjectWriteData = Omit<Prisma.ProjectUncheckedCreateInput, 'technologies' | 'features'> & {
  technologyIds?: string[];
  features?: { title: string; description: string; displayOrder?: number }[];
};

export interface AdminProjectRepository {
  categoryExists(id: string): Promise<boolean>;
  /** Returns which of the given technology IDs exist. */
  findExistingTechnologyIds(ids: string[]): Promise<string[]>;
  /** Creates the project with its technology links and features in one atomic write. */
  create(data: ProjectWriteData): Promise<AdminProjectRecord>;
  findById(id: string): Promise<AdminProjectRecord | null>;
  /** All projects regardless of publication state; fetches limit + 1 to detect a next page. */
  findMany(filters: AdminProjectFilters, limit: number, cursor?: ProjectCursor): Promise<AdminProjectListRecord[]>;
}

export function createAdminProjectRepository(
  prisma?: Pick<PrismaClient, 'project' | 'projectCategory' | 'technology'>,
): AdminProjectRepository {
  const db = () => prisma ?? getPrisma();
  return {
    categoryExists: async (id) => (await db().projectCategory.count({ where: { id } })) > 0,
    findExistingTechnologyIds: async (ids) =>
      (await db().technology.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((t) => t.id),
    create: ({ technologyIds = [], features = [], ...scalars }) =>
      db().project.create({
        data: {
          ...scalars,
          technologies: { create: technologyIds.map((technologyId, displayOrder) => ({ technologyId, displayOrder })) },
          features: { create: features.map((f, i) => ({ ...f, displayOrder: f.displayOrder ?? i })) },
        },
        include: adminProjectInclude,
      }),
    findById: (id) => db().project.findUnique({ where: { id }, include: adminProjectInclude }),
    findMany: ({ published, ...filters }, limit, cursor) =>
      db().project.findMany({
        where: { AND: [...(published === undefined ? [] : [{ published }]), ...projectListConditions(filters, cursor)] },
        include: listInclude,
        orderBy: CATALOGUE_ORDER,
        take: limit + 1,
      }),
  };
}
