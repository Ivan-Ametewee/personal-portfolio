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
    update: vi.fn(async () => detailRecord()),
    delete: vi.fn(async () => undefined),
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
    const rows = [
      detailRecord({ id: '00000000-0000-4000-8000-000000000001', displayOrder: 0 }),
      detailRecord({ id: '00000000-0000-4000-8000-000000000002', displayOrder: 1 }),
    ];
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

describe('admin project service: update', () => {
  const ID = '550e8400-e29b-41d4-a716-446655440001';
  const draft = () =>
    detailRecord({ published: false, categoryId: null, contribution: null, startDate: new Date('2026-03-01T00:00:00Z'), endDate: null });

  it('passes only the supplied fields to the repository', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => draft()) });
    await service.update(ID, { shortDescription: 'Updated.', featured: true });
    expect(repository.update).toHaveBeenCalledWith(ID, { shortDescription: 'Updated.', featured: true });
  });

  it('converts dates and forwards relationship replacements', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => draft()) });
    await service.update(ID, { endDate: '2026-04-01', technologyIds: [TECH_A], features: [] });
    expect(repository.update).toHaveBeenCalledWith(ID, { endDate: new Date('2026-04-01T00:00:00.000Z'), technologyIds: [TECH_A], features: [] });
  });

  it('returns 404 for an unknown project', async () => {
    const { service, repository } = setup({ findById: async () => null });
    await expect(service.update(ID, { title: 'X' })).rejects.toMatchObject({ statusCode: 404 });
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('validates date order against the stored start date', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => draft()) });
    await expect(service.update(ID, { endDate: '2026-01-01' })).rejects.toMatchObject({ statusCode: 400, details: [{ field: 'endDate' }] });
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('requires a demo path when switching to an interactive demo', async () => {
    const { service } = setup({ findById: vi.fn(async () => draft()) });
    await expect(service.update(ID, { demoType: 'INTERACTIVE' })).rejects.toMatchObject({ details: [{ field: 'demoPath' }] });
  });

  it('keeps published projects publishable', async () => {
    const published = detailRecord({ published: true, categoryId: CATEGORY, contribution: 'Mine.' });
    const { service, repository } = setup({ findById: vi.fn(async () => published) });
    await expect(service.update(ID, { contribution: null })).rejects.toMatchObject({ statusCode: 400, details: [{ field: 'contribution' }] });
    await expect(service.update(ID, { status: 'ARCHIVED' })).rejects.toMatchObject({ details: [{ field: 'status' }] });
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('validates new category and technology references', async () => {
    const { service } = setup({ findById: vi.fn(async () => draft()), categoryExists: async () => false });
    await expect(service.update(ID, { categoryId: CATEGORY })).rejects.toMatchObject({ details: [{ field: 'categoryId' }] });
  });

  it('maps slug conflicts to 409 and concurrent deletion to 404', async () => {
    const err = (code: string) => new Prisma.PrismaClientKnownRequestError('x', { code, clientVersion: 'test' });
    const conflict = setup({ findById: vi.fn(async () => draft()), update: async () => Promise.reject(err('P2002')) });
    await expect(conflict.service.update(ID, { slug: 'taken' })).rejects.toMatchObject({ statusCode: 409 });
    const gone = setup({ findById: vi.fn(async () => draft()), update: async () => Promise.reject(err('P2025')) });
    await expect(gone.service.update(ID, { title: 'X' })).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe('admin project service: delete', () => {
  it('deletes through the repository', async () => {
    const { service, repository } = setup();
    await service.delete(CATEGORY);
    expect(repository.delete).toHaveBeenCalledWith(CATEGORY);
  });

  it('maps a missing project to 404', async () => {
    const missing = new Prisma.PrismaClientKnownRequestError('No record', { code: 'P2025', clientVersion: 'test' });
    const { service } = setup({ delete: async () => Promise.reject(missing) });
    await expect(service.delete(CATEGORY)).rejects.toMatchObject({ statusCode: 404, message: 'Project not found.' });
  });
});

describe('admin project service: publish', () => {
  const ready = () => detailRecord({ published: false, publishedAt: null, categoryId: CATEGORY, contribution: 'Mine.', status: 'COMPLETED' });

  it('publishes a complete project and stamps publishedAt', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => ready()) });
    await service.publish(CATEGORY);
    expect(repository.update).toHaveBeenCalledWith(CATEGORY, { published: true, publishedAt: NOW });
  });

  it('rejects incomplete or archived projects with field details', async () => {
    const { service, repository } = setup({
      findById: vi.fn(async () => detailRecord({ published: false, categoryId: null, contribution: '  ', status: 'ARCHIVED' })),
    });
    const err = await service.publish(CATEGORY).catch((e) => e);
    expect(err.statusCode).toBe(400);
    expect(err.details.map((d: { field: string }) => d.field).sort()).toEqual(['categoryId', 'contribution', 'status']);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('is idempotent for already published projects', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => ({ ...ready(), published: true })) });
    expect(await service.publish(CATEGORY)).toMatchObject({ published: true });
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('returns 404 for an unknown project', async () => {
    const { service } = setup({ findById: async () => null });
    await expect(service.publish(CATEGORY)).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe('admin project service: unpublish', () => {
  it('unpublishes and clears publishedAt', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => detailRecord({ published: true })) });
    await service.unpublish(CATEGORY);
    expect(repository.update).toHaveBeenCalledWith(CATEGORY, { published: false, publishedAt: null });
  });

  it('is idempotent for drafts and 404s for unknown projects', async () => {
    const draft = setup({ findById: vi.fn(async () => detailRecord({ published: false })) });
    await draft.service.unpublish(CATEGORY);
    expect(draft.repository.update).not.toHaveBeenCalled();
    await expect(setup({ findById: async () => null }).service.unpublish(CATEGORY)).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe('admin project service: archive', () => {
  it('archives and unpublishes', async () => {
    const { service, repository } = setup({ findById: vi.fn(async () => detailRecord({ published: true, status: 'COMPLETED' })) });
    await service.archive(CATEGORY);
    expect(repository.update).toHaveBeenCalledWith(CATEGORY, { status: 'ARCHIVED', published: false, publishedAt: null });
  });

  it('is idempotent and 404s for unknown projects', async () => {
    const done = setup({ findById: vi.fn(async () => detailRecord({ published: false, status: 'ARCHIVED' })) });
    await done.service.archive(CATEGORY);
    expect(done.repository.update).not.toHaveBeenCalled();
    await expect(setup({ findById: async () => null }).service.archive(CATEGORY)).rejects.toMatchObject({ statusCode: 404 });
  });
});
