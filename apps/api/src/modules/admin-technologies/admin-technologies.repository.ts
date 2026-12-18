import type { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

const include = { _count: { select: { projects: true } } } satisfies Prisma.TechnologyInclude;
export type AdminTechnologyRecord = Prisma.TechnologyGetPayload<{ include: typeof include }>;

export interface AdminTechnologyRepository {
  findAll(): Promise<AdminTechnologyRecord[]>;
  /** Number of projects linked to the technology, or null if it does not exist. */
  countProjectLinks(id: string): Promise<number | null>;
  create(data: Prisma.TechnologyCreateInput): Promise<AdminTechnologyRecord>;
  update(id: string, data: Prisma.TechnologyUpdateInput): Promise<AdminTechnologyRecord>;
  delete(id: string): Promise<void>;
}

export function createAdminTechnologyRepository(prisma?: Pick<PrismaClient, 'technology'>): AdminTechnologyRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findAll: () => db().technology.findMany({ include, orderBy: [{ name: 'asc' }, { id: 'asc' }] }),
    countProjectLinks: async (id) =>
      (await db().technology.findUnique({ where: { id }, include }))?._count.projects ?? null,
    create: (data) => db().technology.create({ data, include }),
    update: (id, data) => db().technology.update({ where: { id }, data, include }),
    delete: async (id) => {
      await db().technology.delete({ where: { id }, select: { id: true } });
    },
  };
}
