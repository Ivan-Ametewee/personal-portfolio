import type { Experience, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface ExperienceRepository {
  /** Published experience records, most recent first. */
  findPublished(): Promise<Experience[]>;
}

export function createExperienceRepository(prisma?: Pick<PrismaClient, 'experience'>): ExperienceRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findPublished: () =>
      db().experience.findMany({
        where: { published: true },
        orderBy: [{ startDate: 'desc' }, { displayOrder: 'asc' }, { id: 'asc' }],
      }),
  };
}
