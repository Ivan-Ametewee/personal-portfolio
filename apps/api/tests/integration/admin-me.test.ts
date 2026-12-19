import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import type { AdminService } from '../../src/modules/admin/admin.service.js';
import type { TokenVerifier } from '../../src/modules/auth/token-verifier.js';
import { createTestApp } from '../helpers/test-app.js';

const auth: TokenVerifier = {
  async verify(token) {
    if (token === 'admin-token') return { userId: 'admin-user', email: 'admin@example.com' };
    if (token === 'user-token') return { userId: 'plain-user', email: 'user@example.com' };
    throw AppError.unauthorized('Invalid or expired access token.');
  },
};
const admin: AdminService = {
  async resolve(identity) {
    if (identity.userId !== 'admin-user') throw AppError.forbidden('Administrator access is required.');
    return { id: 'a0000000-0000-4000-8000-000000000001', authUserId: 'admin-user', email: identity.email, role: 'ADMIN' };
  },
};
const app = createTestApp({ auth, admin });

describe('GET /api/v1/admin/me', () => {
  it('returns the current administrator without tokens or auth internals', async () => {
    const res = await request(app).get('/api/v1/admin/me').set('Authorization', 'Bearer admin-token');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: { id: 'a0000000-0000-4000-8000-000000000001', email: 'admin@example.com', role: 'ADMIN', active: true },
    });
    expect(res.text).not.toContain('admin-token');
    expect(res.text).not.toContain('admin-user');
  });

  it('requires authentication', async () => {
    expect((await request(app).get('/api/v1/admin/me')).status).toBe(401);
  });

  it('requires administrator authorization', async () => {
    const res = await request(app).get('/api/v1/admin/me').set('Authorization', 'Bearer user-token');
    expect(res.status).toBe(403);
  });

  it('protects unknown admin paths too (no route discovery without auth)', async () => {
    expect((await request(app).get('/api/v1/admin/nope')).status).toBe(401);
  });
});

describe('admin response caching', () => {
  it.each([
    ['an administrator', 'Bearer admin-token', 200],
    ['a non-administrator', 'Bearer user-token', 403],
    ['an invalid token', 'Bearer nope', 401],
  ])('marks the response to %s as no-store', async (_who, header, status) => {
    const res = await request(app).get('/api/v1/admin/me').set('Authorization', header);
    expect(res.status).toBe(status);
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('leaves public responses cacheable', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['cache-control']).toBeUndefined();
  });
});
