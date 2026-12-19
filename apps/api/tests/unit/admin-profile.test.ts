import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import type { Profile } from '../../src/generated/prisma/client.js';
import type { AdminProfileRepository } from '../../src/modules/admin-profile/admin-profile.repository.js';
import { updateProfileSchema } from '../../src/modules/admin-profile/admin-profile.schema.js';
import { createAdminProfileService } from '../../src/modules/admin-profile/admin-profile.service.js';

const ID = '00000000-0000-4000-8000-000000000001';
const row: Profile = {
  id: ID,
  fullName: 'Jane Doe',
  headline: 'Engineer',
  biography: 'Bio',
  email: 'jane@example.com',
  location: 'Accra',
  githubUrl: 'https://github.com/jane',
  linkedinUrl: null,
  websiteUrl: null,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-02T00:00:00Z'),
};

function setup(overrides: Partial<AdminProfileRepository> = {}) {
  const repository: AdminProfileRepository = {
    findPrimary: vi.fn(async () => row),
    update: vi.fn(async (_id, data) => ({ ...row, ...(data as Partial<Profile>) })),
    ...overrides,
  };
  return { repository, service: createAdminProfileService(repository) };
}

describe('profile update schema', () => {
  it('accepts partial updates and turns blank optional text into null', () => {
    expect(updateProfileSchema.parse({ headline: '  Engineer  ' })).toEqual({ headline: 'Engineer' });
    expect(updateProfileSchema.parse({ biography: '   ', location: '' })).toEqual({ biography: null, location: null });
    expect(updateProfileSchema.parse({ email: null, githubUrl: null })).toEqual({ email: null, githubUrl: null });
  });

  it.each([
    [{}, 'an empty update'],
    [{ fullName: '  ' }, 'a blank name'],
    [{ headline: 'x'.repeat(241) }, 'an overlong headline'],
    [{ email: 'not-an-email' }, 'an invalid email'],
    [{ githubUrl: 'javascript:alert(1)' }, 'a non-http URL'],
    [{ phone: '123' }, 'an unknown field'],
  ] as [object, string][])('rejects %j (%s)', (body) => {
    expect(updateProfileSchema.safeParse(body).success).toBe(false);
  });
});

describe('admin profile service', () => {
  it('returns the editable profile with column names and timestamps', async () => {
    expect(await setup().service.get()).toEqual({
      id: ID,
      fullName: 'Jane Doe',
      headline: 'Engineer',
      biography: 'Bio',
      email: 'jane@example.com',
      location: 'Accra',
      githubUrl: 'https://github.com/jane',
      linkedinUrl: null,
      websiteUrl: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    });
  });

  it('updates only the supplied fields of the primary profile', async () => {
    const { service, repository } = setup();
    const updated = await service.update({ headline: 'Network Engineer', linkedinUrl: 'https://linkedin.com/in/jane' });
    expect(repository.update).toHaveBeenCalledWith(ID, { headline: 'Network Engineer', linkedinUrl: 'https://linkedin.com/in/jane' });
    expect(updated.headline).toBe('Network Engineer');
    expect(updated.fullName).toBe('Jane Doe');
  });

  it('returns 404 when no profile exists', async () => {
    const { service, repository } = setup({ findPrimary: vi.fn(async () => null) });
    await expect(service.get()).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.update({ headline: 'X' })).rejects.toBeInstanceOf(AppError);
    expect(repository.update).not.toHaveBeenCalled();
  });
});
