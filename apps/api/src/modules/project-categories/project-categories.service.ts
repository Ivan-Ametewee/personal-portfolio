import { withDatabaseErrors } from '../../common/errors/database-error.js';
import type { ProjectCategoryRepository } from './project-categories.repository.js';

export interface ProjectCategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface ProjectCategoryService {
  listPublic(): Promise<ProjectCategoryDto[]>;
}

export function createProjectCategoryService(repository: ProjectCategoryRepository): ProjectCategoryService {
  return {
    async listPublic() {
      const rows = await withDatabaseErrors(() => repository.findWithPublicProjects());
      return rows.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description }));
    },
  };
}
