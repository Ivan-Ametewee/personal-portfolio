import type { Education, Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface AdminEducationRepository {
  /** All records, published or not, in display order. */
  findAll(): Promise<Education[]>;
  findById(id: string): Promise<Education | null>;
  findPrimaryProfileId(): Promise<string | null>;
  create(data: Prisma.EducationUncheckedCreateInput): Promise<Education>;
  update(id: string, data: Prisma.EducationUncheckedUpdateInput): Promise<Education>;
  delete(id: string): Promise<void>;
}

export function createAdminEducationRepository(prisma?: Pick<PrismaClient, 'education' | 'profile'>): AdminEducationRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findAll: () =>
      db().education.findMany({
        orderBy: [{ displayOrder: 'asc' }, { startDate: { sort: 'desc', nulls: 'last' } }, { id: 'asc' }],
      }),
    findById: (id) => db().education.findUnique({ where: { id } }),
    findPrimaryProfileId: async () =>
      (await db().profile.findFirst({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], select: { id: true } }))?.id ?? null,
    create: (data) => db().education.create({ data }),
    update: (id, data) => db().education.update({ where: { id }, data }),
    delete: async (id) => {
      await db().education.delete({ where: { id }, select: { id: true } });
    },
  };
}
