import type { Experience, Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface AdminExperienceRepository {
  /** All records, published or not, most recent first. */
  findAll(): Promise<Experience[]>;
  findById(id: string): Promise<Experience | null>;
  /** The portfolio owner's profile, which new records belong to. */
  findPrimaryProfileId(): Promise<string | null>;
  create(data: Prisma.ExperienceUncheckedCreateInput): Promise<Experience>;
  update(id: string, data: Prisma.ExperienceUncheckedUpdateInput): Promise<Experience>;
  delete(id: string): Promise<void>;
}

export function createAdminExperienceRepository(
  prisma?: Pick<PrismaClient, 'experience' | 'profile'>,
): AdminExperienceRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findAll: () => db().experience.findMany({ orderBy: [{ startDate: 'desc' }, { displayOrder: 'asc' }, { id: 'asc' }] }),
    findById: (id) => db().experience.findUnique({ where: { id } }),
    findPrimaryProfileId: async () =>
      (await db().profile.findFirst({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], select: { id: true } }))?.id ?? null,
    create: (data) => db().experience.create({ data }),
    update: (id, data) => db().experience.update({ where: { id }, data }),
    delete: async (id) => {
      await db().experience.delete({ where: { id }, select: { id: true } });
    },
  };
}
