import { describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../src/generated/prisma/client.js';
import type { AdminExperienceRepository } from '../../src/modules/admin-experience/admin-experience.repository.js';
import { createExperienceSchema, updateExperienceSchema } from '../../src/modules/admin-experience/admin-experience.schema.js';
import { createAdminExperienceService } from '../../src/modules/admin-experience/admin-experience.service.js';
import { experienceRow } from '../helpers/content-fixtures.js';

const ID = 'e0000000-0000-4000-8000-000000000001';
const PROFILE = '00000000-0000-4000-8000-000000000001';
const base = { organization: 'Org', position: 'Engineer', employmentType: 'EMPLOYMENT' as const, startDate: '2025-01-01' };

function setup(overrides: Partial<AdminExperienceRepository> = {}) {
  const repository: AdminExperienceRepository = {
    findAll: vi.fn(async () => [experienceRow()]),
    findById: vi.fn(async () => experienceRow()),
    findPrimaryProfileId: vi.fn(async () => PROFILE),
    create: vi.fn(async () => experienceRow()),
    update: vi.fn(async () => experienceRow()),
    delete: vi.fn(async () => undefined),
    ...overrides,
  };
  return { repository, service: createAdminExperienceService(repository) };
}

describe('experience schemas', () => {
  const issues = (input: unknown) => {
    const r = createExperienceSchema.safeParse(input);
    return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
  };

  it('accepts a current position without an end date', () => {
    expect(issues({ ...base, current: true })).toEqual([]);
  });

  it('accepts a past position with an end date', () => {
    expect(issues({ ...base, endDate: '2025-06-30' })).toEqual([]);
  });

  it.each([
    [{ current: true, endDate: '2025-06-30' }, 'cannot have an end date'],
    [{ current: false }, 'end date is required'],
    [{ endDate: '2024-12-31' }, 'before the start date'],
    [{ startDate: '2025-13-01', endDate: '2025-06-30' }, 'startDate'],
  ])('rejects %o', (patch, expected) => {
    expect(issues({ ...base, ...patch }).join(' | ')).toContain(expected);
  });

  it('requires startDate and other required fields', () => {
    const { startDate: _s, ...rest } = base;
    expect(issues({ ...rest, current: true }).join()).toContain('startDate');
  });

  it('update schema rejects empty bodies and unknown fields', () => {
    expect(updateExperienceSchema.safeParse({}).success).toBe(false);
    expect(updateExperienceSchema.safeParse({ profileId: PROFILE }).success).toBe(false);
  });
});

describe('admin experience service', () => {
  it('lists all records with admin fields', async () => {
    const [dto] = await setup().service.list();
    expect(dto).toMatchObject({ current: true, published: true, displayOrder: 0, createdAt: expect.any(String) });
  });

  it('creates a record under the primary profile with mapped columns', async () => {
    const { service, repository } = setup();
    await service.create({ ...base, current: true });
    expect(repository.create).toHaveBeenCalledWith({
      organization: 'Org',
      position: 'Engineer',
      employmentType: 'EMPLOYMENT',
      currentlyWorking: true,
      startDate: new Date('2025-01-01T00:00:00.000Z'),
      profileId: PROFILE,
    });
  });

  it('refuses to create when no profile exists', async () => {
    const { service } = setup({ findPrimaryProfileId: async () => null });
    await expect(service.create({ ...base, current: true })).rejects.toMatchObject({ statusCode: 409 });
  });

  it('checks date rules against the merged record on update', async () => {
    // Stored row is a current position (no end date); setting current=false alone leaves no end date.
    const { service, repository } = setup();
    await expect(service.update(ID, { current: false })).rejects.toMatchObject({ statusCode: 400, details: [{ field: 'endDate' }] });
    await service.update(ID, { current: false, endDate: '2026-01-31' });
    expect(repository.update).toHaveBeenCalledWith(ID, { currentlyWorking: false, endDate: new Date('2026-01-31T00:00:00.000Z') });
  });

  it('returns 404 for unknown records on update and delete', async () => {
    const missing = new Prisma.PrismaClientKnownRequestError('x', { code: 'P2025', clientVersion: 'test' });
    await expect(setup({ findById: async () => null }).service.update(ID, { position: 'X' })).rejects.toMatchObject({ statusCode: 404 });
    await expect(setup({ delete: async () => Promise.reject(missing) }).service.delete(ID)).rejects.toMatchObject({ statusCode: 404 });
  });
});
