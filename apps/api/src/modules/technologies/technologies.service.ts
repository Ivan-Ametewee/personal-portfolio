import { withDatabaseErrors } from '../../common/errors/database-error.js';
import type { TechnologyCategory } from '../../generated/prisma/client.js';
import type { TechnologyRepository } from './technologies.repository.js';

export interface TechnologyDto {
  id: string;
  name: string;
  slug: string;
  category: TechnologyCategory;
}

export interface TechnologyService {
  listPublic(projectId?: string): Promise<TechnologyDto[]>;
}

export function createTechnologyService(repository: TechnologyRepository): TechnologyService {
  return {
    async listPublic(projectId) {
      const rows = await withDatabaseErrors(() => repository.findPublic(projectId));
      return rows.map((t) => ({ id: t.id, name: t.name, slug: t.slug, category: t.category }));
    },
  };
}
