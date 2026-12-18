import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createProjectCategoryRepository } from '../../src/modules/project-categories/project-categories.repository.js';
import { createProjectCategoryService } from '../../src/modules/project-categories/project-categories.service.js';
import { PUBLIC_PROJECT_WHERE } from '../../src/modules/projects/projects.repository.js';
import { categoryRow } from '../helpers/project-fixtures.js';
import { createTestApp } from '../helpers/test-app.js';

describe('GET /api/v1/project-categories', () => {
  it('returns categories in the collection format without internal fields', async () => {
    const service = createProjectCategoryService({ findWithPublicProjects: async () => [categoryRow] });
    const res = await request(createTestApp({ projectCategories: service })).get('/api/v1/project-categories');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: { items: [{ id: categoryRow.id, name: 'Software Engineering', slug: 'software-engineering', description: null }] },
    });
  });

  it('queries only categories used by public projects, in a stable order', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    await createProjectCategoryRepository({ projectCategory: { findMany } } as never).findWithPublicProjects();
    expect(findMany).toHaveBeenCalledWith({
      where: { projects: { some: PUBLIC_PROJECT_WHERE } },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }],
    });
  });
});
