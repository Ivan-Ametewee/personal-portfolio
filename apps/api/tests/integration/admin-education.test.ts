import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

const ID = 'd0000000-0000-4000-8000-000000000001';
const body = { institution: 'Uni', qualification: 'BSc', startDate: '2022-01-01' };

function setup() {
  const adminEducation = {
    list: vi.fn(async () => [{ id: ID }]),
    create: vi.fn(async () => ({ id: ID })),
    update: vi.fn(async () => ({ id: ID })),
    delete: vi.fn(async () => undefined),
  };
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminEducation } as never), adminEducation };
}

describe('admin education CRUD', () => {
  it('lists, creates, updates and deletes for administrators', async () => {
    const { app, adminEducation } = setup();
    expect((await request(app).get('/api/v1/admin/education').set(asAdmin)).body.data).toEqual({ items: [{ id: ID }] });
    expect((await request(app).post('/api/v1/admin/education').set(asAdmin).send(body)).status).toBe(201);
    expect(adminEducation.create).toHaveBeenCalledWith(body);
    expect((await request(app).patch(`/api/v1/admin/education/${ID}`).set(asAdmin).send({ grade: 'First Class' })).status).toBe(200);
    expect(adminEducation.update).toHaveBeenCalledWith(ID, { grade: 'First Class' });
    expect((await request(app).delete(`/api/v1/admin/education/${ID}`).set(asAdmin)).status).toBe(204);
  });

  it('validates dates before calling the service', async () => {
    const { app, adminEducation } = setup();
    const res = await request(app)
      .post('/api/v1/admin/education')
      .set(asAdmin)
      .send({ ...body, endDate: '2021-01-01' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('endDate');
    expect(adminEducation.create).not.toHaveBeenCalled();
  });

  it.each([
    ['get', '/api/v1/admin/education'],
    ['post', '/api/v1/admin/education'],
    ['patch', `/api/v1/admin/education/${ID}`],
    ['delete', `/api/v1/admin/education/${ID}`],
  ] as const)('%s %s requires an administrator', async (method, path) => {
    const { app } = setup();
    expect((await request(app)[method](path)).status).toBe(401);
    expect((await request(app)[method](path).set(asUser)).status).toBe(403);
  });
});
