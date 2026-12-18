import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

const ID = '10000000-0000-4000-8000-000000000001';

function setup() {
  const adminContactMessages = {
    list: vi.fn(async () => ({ items: [{ id: ID }], nextCursor: null })),
    getById: vi.fn(async () => ({ id: ID })),
    updateStatus: vi.fn(async () => ({ id: ID, status: 'READ' })),
    delete: vi.fn(async () => undefined),
  };
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminContactMessages } as never), adminContactMessages };
}

describe('admin contact messages', () => {
  it('lists with status filtering and limit', async () => {
    const { app, adminContactMessages } = setup();
    const res = await request(app).get('/api/v1/admin/contact-messages?status=UNREAD&limit=20').set(asAdmin);
    expect(res.status).toBe(200);
    expect(adminContactMessages.list).toHaveBeenCalledWith({ status: 'UNREAD', limit: 20 });
    expect((await request(app).get('/api/v1/admin/contact-messages?status=NEW').set(asAdmin)).status).toBe(400);
  });

  it('retrieves, updates status and deletes', async () => {
    const { app, adminContactMessages } = setup();
    expect((await request(app).get(`/api/v1/admin/contact-messages/${ID}`).set(asAdmin)).status).toBe(200);
    const patched = await request(app).patch(`/api/v1/admin/contact-messages/${ID}`).set(asAdmin).send({ status: 'READ' });
    expect(patched.body.data.status).toBe('READ');
    expect(adminContactMessages.updateStatus).toHaveBeenCalledWith(ID, 'READ');
    expect((await request(app).delete(`/api/v1/admin/contact-messages/${ID}`).set(asAdmin)).status).toBe(204);
  });

  it('only allows status changes', async () => {
    const { app, adminContactMessages } = setup();
    const res = await request(app).patch(`/api/v1/admin/contact-messages/${ID}`).set(asAdmin).send({ status: 'READ', message: 'edited' });
    expect(res.status).toBe(400);
    expect(adminContactMessages.updateStatus).not.toHaveBeenCalled();
  });

  it.each([
    ['get', '/api/v1/admin/contact-messages'],
    ['get', `/api/v1/admin/contact-messages/${ID}`],
    ['patch', `/api/v1/admin/contact-messages/${ID}`],
    ['delete', `/api/v1/admin/contact-messages/${ID}`],
  ] as const)('rejects non-admin %s %s', async (method, path) => {
    const { app } = setup();
    expect((await request(app)[method](path)).status).toBe(401);
    expect((await request(app)[method](path).set(asUser)).status).toBe(403);
  });
});
