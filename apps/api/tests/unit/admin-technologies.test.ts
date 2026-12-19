import { describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../src/generated/prisma/client.js';
import type { AdminTechnologyRepository } from '../../src/modules/admin-technologies/admin-technologies.repository.js';
import { createTechnologySchema, updateTechnologySchema } from '../../src/modules/admin-technologies/admin-technologies.schema.js';
import { createAdminTechnologyService } from '../../src/modules/admin-technologies/admin-technologies.service.js';

const ID = 'b0000000-0000-4000-8000-000000000001';
const now = new Date('2026-01-01T00:00:00Z');
const row = {
  id: ID,
  name: 'React',
  slug: 'react',
  category: 'FRONTEND' as const,
  iconUrl: null,
  websiteUrl: null,
  createdAt: now,
  updatedAt: now,
  _count: { projects: 2 },
};
const prismaError = (code: string) => new Prisma.PrismaClientKnownRequestError('x', { code, clientVersion: 'test' });

function setup(overrides: Partial<AdminTechnologyRepository> = {}) {
  const repository: AdminTechnologyRepository = {
    findAll: vi.fn(async () => [row]),
    countProjectLinks: vi.fn(async () => 0),
    create: vi.fn(async () => row),
    update: vi.fn(async () => row),
    delete: vi.fn(async () => undefined),
    ...overrides,
  };
  return { repository, service: createAdminTechnologyService(repository) };
}

describe('technology schemas', () => {
  it('requires name, slug and category; validates URLs', () => {
    expect(createTechnologySchema.safeParse({ name: 'React', slug: 'react', category: 'FRONTEND' }).success).toBe(true);
    expect(createTechnologySchema.safeParse({ name: 'React', slug: 'react' }).success).toBe(false);
    expect(createTechnologySchema.safeParse({ name: 'React', slug: 'React JS', category: 'FRONTEND' }).success).toBe(false);
    expect(createTechnologySchema.safeParse({ name: 'React', slug: 'react', category: 'FRONTEND', iconUrl: 'ftp://x' }).success).toBe(false);
    expect(updateTechnologySchema.safeParse({}).success).toBe(false);
  });
});

describe('admin technology service', () => {
  it('lists technologies with their project usage', async () => {
    expect((await setup().service.list())[0]).toMatchObject({ slug: 'react', projectCount: 2 });
  });

  it('rejects duplicate names or slugs with 409', async () => {
    const { service } = setup({ create: async () => Promise.reject(prismaError('P2002')) });
    await expect(service.create({ name: 'React', slug: 'react', category: 'FRONTEND' })).rejects.toMatchObject({ statusCode: 409 });
    await expect(setup({ update: async () => Promise.reject(prismaError('P2002')) }).service.update(ID, { slug: 'vue' })).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('refuses to delete a technology still used by projects', async () => {
    const { service, repository } = setup({ countProjectLinks: async () => 2 });
    await expect(service.delete(ID)).rejects.toMatchObject({ statusCode: 409, message: expect.stringContaining('2 project') });
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('deletes unused technologies and 404s unknown ones', async () => {
    const { service, repository } = setup();
    await service.delete(ID);
    expect(repository.delete).toHaveBeenCalledWith(ID);
    await expect(setup({ countProjectLinks: async () => null }).service.delete(ID)).rejects.toMatchObject({ statusCode: 404 });
    await expect(setup({ update: async () => Promise.reject(prismaError('P2025')) }).service.update(ID, { name: 'X' })).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});
