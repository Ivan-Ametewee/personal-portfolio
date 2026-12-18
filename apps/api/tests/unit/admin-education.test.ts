import { describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../src/generated/prisma/client.js';
import type { AdminEducationRepository } from '../../src/modules/admin-education/admin-education.repository.js';
import { createEducationSchema, updateEducationSchema } from '../../src/modules/admin-education/admin-education.schema.js';
import { createAdminEducationService } from '../../src/modules/admin-education/admin-education.service.js';
import { educationRow } from '../helpers/content-fixtures.js';

const ID = 'd0000000-0000-4000-8000-000000000001';
const PROFILE = '00000000-0000-4000-8000-000000000001';
const base = { institution: 'Uni', qualification: 'BSc' };

function setup(overrides: Partial<AdminEducationRepository> = {}) {
  const repository: AdminEducationRepository = {
    findAll: vi.fn(async () => [educationRow()]),
    findById: vi.fn(async () => educationRow()),
    findPrimaryProfileId: vi.fn(async () => PROFILE),
    create: vi.fn(async () => educationRow()),
    update: vi.fn(async () => educationRow()),
    delete: vi.fn(async () => undefined),
    ...overrides,
  };
  return { repository, service: createAdminEducationService(repository) };
}

describe('education schemas', () => {
  it('accepts records with or without dates', () => {
    expect(createEducationSchema.safeParse(base).success).toBe(true);
    expect(createEducationSchema.safeParse({ ...base, startDate: '2022-01-01', endDate: '2025-09-01' }).success).toBe(true);
  });

  it('rejects impossible dates and reversed ranges', () => {
    expect(createEducationSchema.safeParse({ ...base, startDate: '2022-02-30' }).success).toBe(false);
    expect(createEducationSchema.safeParse({ ...base, startDate: '2025-01-01', endDate: '2024-01-01' }).success).toBe(false);
  });

  it('requires institution and qualification; update needs a field', () => {
    expect(createEducationSchema.safeParse({ institution: 'Uni' }).success).toBe(false);
    expect(updateEducationSchema.safeParse({}).success).toBe(false);
  });
});

describe('admin education service', () => {
  it('stores date-only values as midnight UTC and returns them unchanged', async () => {
    const { service, repository } = setup();
    const dto = await service.create({ ...base, startDate: '2022-01-01', endDate: null });
    expect(repository.create).toHaveBeenCalledWith({
      ...base,
      startDate: new Date('2022-01-01T00:00:00.000Z'),
      endDate: null,
      profileId: PROFILE,
    });
    expect(dto).toMatchObject({ startDate: '2022-01-01', endDate: '2025-09-01', published: true });
  });

  it('checks date order against stored values on update', async () => {
    const { service, repository } = setup();
    await expect(service.update(ID, { endDate: '2021-12-31' })).rejects.toMatchObject({ statusCode: 400 });
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('returns 404 for unknown records and 409 without a profile', async () => {
    const missing = new Prisma.PrismaClientKnownRequestError('x', { code: 'P2025', clientVersion: 'test' });
    await expect(setup({ findById: async () => null }).service.update(ID, { grade: 'A' })).rejects.toMatchObject({ statusCode: 404 });
    await expect(setup({ delete: async () => Promise.reject(missing) }).service.delete(ID)).rejects.toMatchObject({ statusCode: 404 });
    await expect(setup({ findPrimaryProfileId: async () => null }).service.create(base)).rejects.toMatchObject({ statusCode: 409 });
  });
});
