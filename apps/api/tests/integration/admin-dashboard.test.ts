import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

describe('GET /api/v1/admin/dashboard', () => {
  const summary = {
    projects: { total: 1, published: 1, drafts: 0 },
    contactMessages: { total: 0, unread: 0 },
    experienceRecords: 0,
    educationRecords: 0,
  };
  const app = createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminDashboard: { summary: vi.fn(async () => summary) } } as never);

  it('returns the summary to administrators', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard').set(asAdmin);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(summary);
  });

  it('is protected', async () => {
    expect((await request(app).get('/api/v1/admin/dashboard')).status).toBe(401);
    expect((await request(app).get('/api/v1/admin/dashboard').set(asUser)).status).toBe(403);
  });
});
