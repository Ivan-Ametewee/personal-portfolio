import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

const ID = 'e0000000-0000-4000-8000-000000000001';
const body = { organization: 'Org', position: 'Engineer', employmentType: 'EMPLOYMENT', startDate: '2025-01-01', current: true };

function setup() {
  const adminExperience = {
    list: vi.fn(async () => [{ id: ID }]),
    create: vi.fn(async () => ({ id: ID })),
    update: vi.fn(async () => ({ id: ID })),
    delete: vi.fn(async () => undefined),
  };
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminExperience } as never), adminExperience };
}

describe('admin experience CRUD', () => {
  it('lists, creates, updates and deletes for administrators', async () => {
    const { app, adminExperience } = setup();
    expect((await request(app).get('/api/v1/admin/experience').set(asAdmin)).body.data).toEqual({ items: [{ id: ID }] });
    expect((await request(app).post('/api/v1/admin/experience').set(asAdmin).send(body)).status).toBe(201);
    expect(adminExperience.create).toHaveBeenCalledWith(body);
    expect((await request(app).patch(`/api/v1/admin/experience/${ID}`).set(asAdmin).send({ position: 'Lead' })).status).toBe(200);
    expect(adminExperience.update).toHaveBeenCalledWith(ID, { position: 'Lead' });
    expect((await request(app).delete(`/api/v1/admin/experience/${ID}`).set(asAdmin)).status).toBe(204);
  });

  it('validates dates before calling the service', async () => {
    const { app, adminExperience } = setup();
    const res = await request(app)
      .post('/api/v1/admin/experience')
      .set(asAdmin)
      .send({ ...body, endDate: '2025-06-01' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('endDate');
    expect(adminExperience.create).not.toHaveBeenCalled();
  });

  it.each([
    ['get', '/api/v1/admin/experience'],
    ['post', '/api/v1/admin/experience'],
    ['patch', `/api/v1/admin/experience/${ID}`],
    ['delete', `/api/v1/admin/experience/${ID}`],
  ] as const)('%s %s requires an administrator', async (method, path) => {
    const { app } = setup();
    expect((await request(app)[method](path)).status).toBe(401);
    expect((await request(app)[method](path).set(asUser)).status).toBe(403);
  });
});
