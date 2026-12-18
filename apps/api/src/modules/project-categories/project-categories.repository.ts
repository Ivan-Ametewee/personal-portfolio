import type { PrismaClient, ProjectCategory } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';
import { PUBLIC_PROJECT_WHERE } from '../projects/projects.repository.js';

export interface ProjectCategoryRepository {
  /** Categories with at least one public project, in display order. */
  findWithPublicProjects(): Promise<ProjectCategory[]>;
}

export function createProjectCategoryRepository(prisma?: Pick<PrismaClient, 'projectCategory'>): ProjectCategoryRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findWithPublicProjects: () =>
      db().projectCategory.findMany({
        where: { projects: { some: PUBLIC_PROJECT_WHERE } },
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }],
      }),
  };
}
