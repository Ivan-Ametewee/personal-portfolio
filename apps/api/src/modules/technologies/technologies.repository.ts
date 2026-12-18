import type { Prisma, PrismaClient, Technology } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';
import { PUBLIC_PROJECT_WHERE } from '../projects/projects.repository.js';

export interface TechnologyRepository {
  /** Distinct technologies used by public projects, optionally limited to one project. */
  findPublic(projectId?: string): Promise<Technology[]>;
}

export function createTechnologyRepository(prisma?: Pick<PrismaClient, 'technology'>): TechnologyRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findPublic: (projectId) => {
      const project: Prisma.ProjectWhereInput = projectId ? { AND: [PUBLIC_PROJECT_WHERE, { id: projectId }] } : PUBLIC_PROJECT_WHERE;
      return db().technology.findMany({
        where: { projects: { some: { project } } },
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
      });
    },
  };
}
