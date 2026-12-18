import type { Education, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface EducationRepository {
  /** Published education records in display order, then most recent first. */
  findPublished(): Promise<Education[]>;
}

export function createEducationRepository(prisma?: Pick<PrismaClient, 'education'>): EducationRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findPublished: () =>
      db().education.findMany({
        where: { published: true },
        orderBy: [{ displayOrder: 'asc' }, { startDate: { sort: 'desc', nulls: 'last' } }, { id: 'asc' }],
      }),
  };
}
