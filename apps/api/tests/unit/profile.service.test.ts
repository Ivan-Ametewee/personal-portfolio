import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import type { Profile } from '../../src/generated/prisma/client.js';
import { createProfileService } from '../../src/modules/profile/profile.service.js';

const profile: Profile = {
  id: '00000000-0000-4000-8000-000000000001',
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

const serviceWith = (findPrimary: () => Promise<Profile | null>) => createProfileService({ findPrimary });

describe('profile service', () => {
  it('returns only public profile fields', async () => {
    const dto = await serviceWith(async () => profile).getPublicProfile();
    expect(dto).toEqual({
      id: profile.id,
      fullName: 'Jane Doe',
      headline: 'Engineer',
      biography: 'Bio',
      location: 'Accra',
      email: 'jane@example.com',
      profileImage: null,
      socialLinks: { github: 'https://github.com/jane', linkedin: null, website: null },
    });
    expect(dto).not.toHaveProperty('createdAt');
    expect(dto).not.toHaveProperty('updatedAt');
  });

  it('throws NOT_FOUND when no profile exists', async () => {
    await expect(serviceWith(async () => null).getPublicProfile()).rejects.toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  });

  it('converts database failures into DATABASE_ERROR without leaking details', async () => {
    const error = await serviceWith(async () => {
      throw new Error('connection to db.internal:5432 refused');
    })
      .getPublicProfile()
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ statusCode: 500, code: 'DATABASE_ERROR', message: 'A database error occurred.' });
    expect((error as Error).cause).toBeInstanceOf(Error);
  });
});
