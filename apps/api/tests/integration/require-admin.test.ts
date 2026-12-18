import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import { errorHandler } from '../../src/common/middleware/error-handler.js';
import { requestId } from '../../src/common/middleware/request-id.js';
import { adminGuard, requireAdmin } from '../../src/common/middleware/require-admin.js';
import type { AdminService } from '../../src/modules/admin/admin.service.js';
import type { TokenVerifier } from '../../src/modules/auth/token-verifier.js';

const verifier: TokenVerifier = {
  async verify(token) {
    if (token === 'admin') return { userId: 'admin-user', email: 'admin@example.com' };
    if (token === 'user') return { userId: 'plain-user', email: 'user@example.com' };
    throw AppError.unauthorized('Invalid or expired access token.');
  },
};

const handler = vi.fn((req: express.Request, res: express.Response) => {
  res.json({ admin: req.admin });
});

const adminService: AdminService = {
  async resolve(identity) {
    if (identity.userId !== 'admin-user') throw AppError.forbidden('Administrator access is required.');
    return { id: 'admin-1', authUserId: identity.userId, email: identity.email, role: 'ADMIN' };
  },
};

function build(guard: express.RequestHandler[]) {
  const app = express();
  app.use(requestId);
  app.get('/admin/thing', ...guard, handler);
  app.use(errorHandler);
  return app;
}

describe('adminGuard', () => {
  const app = build(adminGuard(verifier, adminService));

  it('rejects public visitors with 401 before the handler runs', async () => {
    handler.mockClear();
    expect((await request(app).get('/admin/thing')).status).toBe(401);
    expect((await request(app).get('/admin/thing').set('Authorization', 'Bearer forged')).status).toBe(401);
    expect(handler).not.toHaveBeenCalled();
  });

  it('rejects authenticated non-admin users with 403', async () => {
    handler.mockClear();
    const res = await request(app).get('/admin/thing').set('Authorization', 'Bearer user');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
    expect(handler).not.toHaveBeenCalled();
  });

  it('lets active administrators proceed with admin context attached', async () => {
    const res = await request(app).get('/admin/thing').set('Authorization', 'Bearer admin');
    expect(res.status).toBe(200);
    expect(res.body.admin).toEqual({ id: 'admin-1', authUserId: 'admin-user', email: 'admin@example.com', role: 'ADMIN' });
  });
});

describe('requireAdmin', () => {
  it('fails closed with 401 if authentication did not run', async () => {
    const res = await request(build([requireAdmin(adminService)])).get('/admin/thing');
    expect(res.status).toBe(401);
  });
});
