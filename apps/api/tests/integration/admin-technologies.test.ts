import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

const ID = 'b0000000-0000-4000-8000-000000000001';
const body = { name: 'Vue', slug: 'vue', category: 'FRONTEND' };

function setup() {
  const adminTechnologies = {
    list: vi.fn(async () => [{ id: ID }]),
    create: vi.fn(async () => ({ id: ID })),
    update: vi.fn(async () => ({ id: ID })),
    delete: vi.fn(async () => undefined),
  };
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminTechnologies } as never), adminTechnologies };
}

describe('admin technologies CRUD', () => {
  it('lists, creates, updates and deletes for administrators', async () => {
    const { app, adminTechnologies } = setup();
    expect((await request(app).get('/api/v1/admin/technologies').set(asAdmin)).body.data).toEqual({ items: [{ id: ID }] });
    expect((await request(app).post('/api/v1/admin/technologies').set(asAdmin).send(body)).status).toBe(201);
    expect(adminTechnologies.create).toHaveBeenCalledWith(body);
    expect((await request(app).patch(`/api/v1/admin/technologies/${ID}`).set(asAdmin).send({ websiteUrl: 'https://vuejs.org' })).status).toBe(200);
    expect(adminTechnologies.update).toHaveBeenCalledWith(ID, { websiteUrl: 'https://vuejs.org' });
    expect((await request(app).delete(`/api/v1/admin/technologies/${ID}`).set(asAdmin)).status).toBe(204);
  });

  it('validates input before calling the service', async () => {
    const { app, adminTechnologies } = setup();
    const res = await request(app)
      .post('/api/v1/admin/technologies')
      .set(asAdmin)
      .send({ ...body, slug: 'Vue JS' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('slug');
    expect(adminTechnologies.create).not.toHaveBeenCalled();
  });

  it.each([
    ['get', '/api/v1/admin/technologies'],
    ['post', '/api/v1/admin/technologies'],
    ['patch', `/api/v1/admin/technologies/${ID}`],
    ['delete', `/api/v1/admin/technologies/${ID}`],
  ] as const)('%s %s requires an administrator', async (method, path) => {
    const { app } = setup();
    expect((await request(app)[method](path)).status).toBe(401);
    expect((await request(app)[method](path).set(asUser)).status).toBe(403);
  });
});
