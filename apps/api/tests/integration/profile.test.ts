import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createProfileService } from '../../src/modules/profile/profile.service.js';
import { createTestApp } from '../helpers/test-app.js';

const profileRow = {
  id: '00000000-0000-4000-8000-000000000001',
  fullName: 'Jane Doe',
  headline: 'Engineer',
  biography: null,
  email: null,
  location: 'Accra',
  githubUrl: null,
  linkedinUrl: null,
  websiteUrl: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const appWithProfile = (row: typeof profileRow | null) =>
  createTestApp({ profile: createProfileService({ findPrimary: async () => row }) });

describe('GET /api/v1/profile', () => {
  it('returns 200 with the public profile', async () => {
    const res = await request(appWithProfile(profileRow)).get('/api/v1/profile');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: {
        id: profileRow.id,
        fullName: 'Jane Doe',
        headline: 'Engineer',
        biography: null,
        location: 'Accra',
        email: null,
        profileImage: null,
        socialLinks: { github: null, linkedin: null, website: null },
      },
    });
  });

  it('returns 404 in the standard error format when no profile exists', async () => {
    const res = await request(appWithProfile(null)).get('/api/v1/profile');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: { code: 'NOT_FOUND' } });
  });

  it('returns 500 DATABASE_ERROR when the database fails', async () => {
    const app = createTestApp({
      profile: createProfileService({
        findPrimary: async () => {
          throw new Error('password authentication failed for user "postgres"');
        },
      }),
    });
    const res = await request(app).get('/api/v1/profile');
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('DATABASE_ERROR');
    expect(res.text).not.toContain('password');
  });
});
