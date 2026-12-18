import { describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../src/generated/prisma/client.js';
import type { AdminProjectRepository } from '../../src/modules/admin-projects/admin-projects.repository.js';
import { createAdminProjectService } from '../../src/modules/admin-projects/admin-projects.service.js';
import { detailRecord } from '../helpers/project-fixtures.js';

const CATEGORY = '550e8400-e29b-41d4-a716-446655440000';
const TECH_A = '6ba7b810-9dad-41d1-80b4-00c04fd430c8';
const TECH_B = '6ba7b811-9dad-41d1-80b4-00c04fd430c8';
const NOW = new Date('2026-12-18T10:00:00Z');
const minimal = { title: 'Example', slug: 'example', shortDescription: 'Short.', overview: 'Overview.' };

function setup(overrides: Partial<AdminProjectRepository> = {}) {
  const repository: AdminProjectRepository = {
    categoryExists: vi.fn(async () => true),
    findExistingTechnologyIds: vi.fn(async (ids: string[]) => ids),
    create: vi.fn(async () => detailRecord()),
    findMany: vi.fn(async () => [detailRecord()]),
    findById: vi.fn(async () => detailRecord()),
    ...overrides,
  };
  return { repository, service: createAdminProjectService(repository, () => NOW) };
}

describe('admin project service: create', () => {
  it('creates a draft and returns the admin representation', async () => {
    const { service, repository } = setup();
    const dto = await service.create({ ...minimal, startDate: '2026-01-01', endDate: null, technologyIds: [TECH_A] });
    expect(repository.create).toHaveBeenCalledWith({
      ...minimal,
      startDate: new Date('2026-01-01T00:00:00.000Z'),
      endDate: null,
      technologyIds: [TECH_A],
    });
    expect(dto).toMatchObject({ slug: detailRecord().slug, published: detailRecord().published });
    expect(dto).toHaveProperty('createdAt');
  });

  it('rejects an unknown category', async () => {
    const { service, repository } = setup({ categoryExists: async () => false });
    await expect(service.create({ ...minimal, categoryId: CATEGORY })).rejects.toMatchObject({
      statusCode: 400,
      details: [{ field: 'categoryId', message: 'Category does not exist.' }],
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects unknown technology IDs and names them', async () => {
    const { service, repository } = setup({ findExistingTechnologyIds: async () => [TECH_A] });
    const err = await service.create({ ...minimal, technologyIds: [TECH_A, TECH_B] }).catch((e) => e);
    expect(err).toMatchObject({ statusCode: 400, details: [{ field: 'technologyIds' }] });
    expect(err.details[0].message).toContain(TECH_B);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('maps duplicate slugs to 409 CONFLICT', async () => {
    const unique = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', { code: 'P2002', clientVersion: 'test' });
    const { service } = setup({ create: async () => Promise.reject(unique) });
    await expect(service.create(minimal)).rejects.toMatchObject({ statusCode: 409, code: 'CONFLICT' });
  });

  it('hides other database failures', async () => {
    const { service } = setup({ create: async () => Promise.reject(new Error('relation "projects" does not exist')) });
    await expect(service.create(minimal)).rejects.toMatchObject({ statusCode: 500, code: 'DATABASE_ERROR' });
  });

  it('refuses to create a published project missing required public content', async () => {
    const { service, repository } = setup();
    const err = await service.create({ ...minimal, published: true }).catch((e) => e);
    expect(err.statusCode).toBe(400);
    expect(err.details.map((d: { field: string }) => d.field).sort()).toEqual(['categoryId', 'contribution']);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('stamps publishedAt when created already published', async () => {
    const { service, repository } = setup();
    await service.create({ ...minimal, published: true, categoryId: CATEGORY, contribution: 'Built it.' });
    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ published: true, publishedAt: NOW }));
  });
});

describe('admin project service: list', () => {
  it('passes publication and other filters through and paginates', async () => {
    const rows = [detailRecord({ id: '00000000-0000-4000-8000-000000000001', displayOrder: 0 }), detailRecord({ id: '00000000-0000-4000-8000-000000000002', displayOrder: 1 })];
    const { service, repository } = setup({ findMany: vi.fn(async () => rows) });
    const page = await service.list({ limit: 1, published: false, status: 'ARCHIVED' });
    expect(repository.findMany).toHaveBeenCalledWith({ published: false, status: 'ARCHIVED' }, 1, undefined);
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ id: rows[0]!.id, published: rows[0]!.published });
    expect(page.items[0]).not.toHaveProperty('overview');
    expect(page.nextCursor).toEqual(expect.any(String));

    await service.list({ limit: 1, cursor: page.nextCursor! });
    expect(repository.findMany).toHaveBeenLastCalledWith({}, 1, { displayOrder: 0, id: rows[0]!.id });
  });
});

describe('admin project service: getById', () => {
  it('returns the full admin representation, including unpublished projects', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => detailRecord({ published: false })) });
    const dto = await service.getById(CATEGORY);
    expect(repository.findById).toHaveBeenCalledWith(CATEGORY);
    expect(dto).toMatchObject({ published: false, overview: detailRecord().overview });
  });

  it('throws 404 for an unknown project', async () => {
    const { service } = setup({ findById: async () => null });
    await expect(service.getById(CATEGORY)).rejects.toMatchObject({ statusCode: 404, message: 'Project not found.' });
  });
});
