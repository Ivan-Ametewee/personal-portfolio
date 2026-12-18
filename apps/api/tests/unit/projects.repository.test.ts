import { describe, expect, it, vi } from 'vitest';
import {
  buildPublishedWhere,
  createProjectRepository,
  PUBLIC_PROJECT_WHERE,
} from '../../src/modules/projects/projects.repository.js';

function fakePrisma() {
  const findMany = vi.fn().mockResolvedValue([]);
  const findFirst = vi.fn().mockResolvedValue(null);
  return { repo: createProjectRepository({ project: { findMany, findFirst } } as never), findMany, findFirst };
}

describe('buildPublishedWhere', () => {
  it('always restricts to published, non-archived projects', () => {
    expect(buildPublishedWhere({})).toEqual({ AND: [PUBLIC_PROJECT_WHERE] });
    expect(PUBLIC_PROJECT_WHERE).toEqual({ published: true, status: { not: 'ARCHIVED' } });
  });

  it('adds only the supplied filters', () => {
    const where = buildPublishedWhere({ category: 'software', featured: false, status: 'COMPLETED', technology: 'react', search: 'auto' });
    expect(where.AND).toEqual([
      PUBLIC_PROJECT_WHERE,
      { category: { slug: 'software' } },
      { featured: false },
      { status: 'COMPLETED' },
      { technologies: { some: { technology: { slug: 'react' } } } },
      {
        OR: [
          { title: { contains: 'auto', mode: 'insensitive' } },
          { shortDescription: { contains: 'auto', mode: 'insensitive' } },
        ],
      },
    ]);
  });

  it('continues after the cursor position', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    expect(buildPublishedWhere({}, { displayOrder: 3, id }).AND).toContainEqual({
      OR: [{ displayOrder: { gt: 3 } }, { displayOrder: 3, id: { gt: id } }],
    });
  });
});

describe('project repository', () => {
  it('fetches limit + 1 rows in deterministic order with relations', async () => {
    const { repo, findMany } = fakePrisma();
    await repo.findPublished({}, 10);
    const args = findMany.mock.calls[0]![0];
    expect(args.take).toBe(11);
    expect(args.orderBy).toEqual([{ displayOrder: 'asc' }, { id: 'asc' }]);
    expect(Object.keys(args.include)).toEqual(['category', 'technologies', 'mediaAssets']);
  });

  it('restricts featured queries to published featured projects', async () => {
    const { repo, findMany } = fakePrisma();
    await repo.findFeatured();
    expect(findMany.mock.calls[0]![0].where).toEqual({ AND: [PUBLIC_PROJECT_WHERE, { featured: true }] });
  });

  it('looks up a slug only among public projects', async () => {
    const { repo, findFirst } = fakePrisma();
    await expect(repo.findPublishedBySlug('regipay')).resolves.toBeNull();
    expect(findFirst.mock.calls[0]![0].where).toEqual({ AND: [PUBLIC_PROJECT_WHERE, { slug: 'regipay' }] });
  });
});

describe('admin project repository: findMany', () => {
  it('omits the public filter and applies the published filter only when given', async () => {
    const { createAdminProjectRepository } = await import('../../src/modules/admin-projects/admin-projects.repository.js');
    const findMany = vi.fn().mockResolvedValue([]);
    const repo = createAdminProjectRepository({ project: { findMany } } as never);
    await repo.findMany({}, 10);
    expect(findMany.mock.calls[0]![0]).toMatchObject({ where: { AND: [] }, take: 11 });
    await repo.findMany({ published: true, status: 'ARCHIVED' }, 10);
    expect(findMany.mock.calls[1]![0].where).toEqual({ AND: [{ published: true }, { status: 'ARCHIVED' }] });
  });
});
