import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

function setup() {
  const adminProfile = {
    get: vi.fn(async () => ({ id: 'p', fullName: 'Jane Doe' })),
    update: vi.fn(async () => ({ id: 'p', fullName: 'Jane Doe', headline: 'New' })),
  };
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminProfile } as never), adminProfile };
}

describe('admin profile', () => {
  it('reads and updates the profile for administrators, without caching', async () => {
    const { app, adminProfile } = setup();
    const read = await request(app).get('/api/v1/admin/profile').set(asAdmin);
    expect(read.status).toBe(200);
    expect(read.body.data).toEqual({ id: 'p', fullName: 'Jane Doe' });
    expect(read.headers['cache-control']).toContain('no-store');
    const res = await request(app).patch('/api/v1/admin/profile').set(asAdmin).send({ headline: 'New', websiteUrl: null });
    expect(res.status).toBe(200);
    expect(adminProfile.update).toHaveBeenCalledWith({ headline: 'New', websiteUrl: null });
  });

  it('validates the body before calling the service', async () => {
    const { app, adminProfile } = setup();
    const res = await request(app).patch('/api/v1/admin/profile').set(asAdmin).send({ email: 'nope' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('email');
    expect(adminProfile.update).not.toHaveBeenCalled();
  });

  it.each(['get', 'patch'] as const)('%s requires an administrator', async (method) => {
    const { app } = setup();
    expect((await request(app)[method]('/api/v1/admin/profile')).status).toBe(401);
    expect((await request(app)[method]('/api/v1/admin/profile').set(asUser)).status).toBe(403);
  });
});
