import { describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../src/generated/prisma/client.js';
import type { AdminSkillRepository } from '../../src/modules/admin-skills/admin-skills.repository.js';
import { createSkillSchema, updateSkillSchema } from '../../src/modules/admin-skills/admin-skills.schema.js';
import { createAdminSkillService } from '../../src/modules/admin-skills/admin-skills.service.js';

const CAT = 'c0000000-0000-4000-8000-000000000001';
const ID = 's0000000-0000-4000-8000-000000000001'.replace('s', 'a');
const now = new Date('2026-01-01T00:00:00Z');
const row = {
  id: ID,
  categoryId: CAT,
  name: 'DHCP',
  description: null,
  proficiencyLevel: 'HANDS_ON_EXPERIENCE' as const,
  displayOrder: 2,
  published: false,
  createdAt: now,
  updatedAt: now,
  category: { id: CAT, name: 'Networking', description: null, displayOrder: 0, createdAt: now, updatedAt: now },
};
const prismaError = (code: string) => new Prisma.PrismaClientKnownRequestError('x', { code, clientVersion: 'test' });

function setup(overrides: Partial<AdminSkillRepository> = {}) {
  const repository: AdminSkillRepository = {
    findAll: vi.fn(async () => [row]),
    categoryExists: vi.fn(async () => true),
    create: vi.fn(async () => row),
    update: vi.fn(async () => row),
    delete: vi.fn(async () => undefined),
    ...overrides,
  };
  return { repository, service: createAdminSkillService(repository) };
}

describe('skill schemas', () => {
  it('requires a category and name, and validates proficiency and order', () => {
    expect(createSkillSchema.safeParse({ categoryId: CAT, name: 'DHCP' }).success).toBe(true);
    expect(createSkillSchema.safeParse({ name: 'DHCP' }).success).toBe(false);
    expect(createSkillSchema.safeParse({ categoryId: CAT, name: 'DHCP', proficiencyLevel: 'PRACTICAL' }).success).toBe(false);
    expect(createSkillSchema.safeParse({ categoryId: CAT, name: 'DHCP', displayOrder: -1 }).success).toBe(false);
    expect(updateSkillSchema.safeParse({}).success).toBe(false);
  });
});

describe('admin skill service', () => {
  it('lists skills including unpublished ones with display order', async () => {
    const [dto] = await setup().service.list();
    expect(dto).toEqual({
      id: ID,
      name: 'DHCP',
      description: null,
      proficiencyLevel: 'HANDS_ON_EXPERIENCE',
      category: { id: CAT, name: 'Networking' },
      displayOrder: 2,
      published: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
  });

  it('validates the category relationship on create and update', async () => {
    const { service, repository } = setup({ categoryExists: async () => false });
    await expect(service.create({ categoryId: CAT, name: 'X' })).rejects.toMatchObject({ statusCode: 400, details: [{ field: 'categoryId' }] });
    await expect(service.update(ID, { categoryId: CAT })).rejects.toMatchObject({ statusCode: 400 });
    expect(repository.create).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('does not look up the category when it is unchanged', async () => {
    const { service, repository } = setup();
    await service.update(ID, { displayOrder: 5 });
    expect(repository.categoryExists).not.toHaveBeenCalled();
    expect(repository.update).toHaveBeenCalledWith(ID, { displayOrder: 5 });
  });

  it('maps duplicate names to 409 and missing skills to 404', async () => {
    await expect(
      setup({ create: async () => Promise.reject(prismaError('P2002')) }).service.create({ categoryId: CAT, name: 'DHCP' }),
    ).rejects.toMatchObject({ statusCode: 409 });
    await expect(setup({ update: async () => Promise.reject(prismaError('P2025')) }).service.update(ID, { name: 'X' })).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(setup({ delete: async () => Promise.reject(prismaError('P2025')) }).service.delete(ID)).rejects.toMatchObject({ statusCode: 404 });
  });
});
