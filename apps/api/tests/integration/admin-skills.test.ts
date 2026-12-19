import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

const ID = 'e0000000-0000-4000-8000-000000000001';
const body = { categoryId: 'c0000000-0000-4000-8000-000000000001', name: 'DHCP' };

function setup() {
  const adminSkills = {
    list: vi.fn(async () => [{ id: ID }]),
    create: vi.fn(async () => ({ id: ID })),
    update: vi.fn(async () => ({ id: ID })),
    delete: vi.fn(async () => undefined),
  };
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminSkills } as never), adminSkills };
}

describe('admin skills CRUD', () => {
  it('lists, creates, updates and deletes for administrators', async () => {
    const { app, adminSkills } = setup();
    expect((await request(app).get('/api/v1/admin/skills').set(asAdmin)).body.data).toEqual({ items: [{ id: ID }] });
    expect((await request(app).post('/api/v1/admin/skills').set(asAdmin).send(body)).status).toBe(201);
    expect(adminSkills.create).toHaveBeenCalledWith(body);
    expect((await request(app).patch(`/api/v1/admin/skills/${ID}`).set(asAdmin).send({ displayOrder: 3 })).status).toBe(200);
    expect(adminSkills.update).toHaveBeenCalledWith(ID, { displayOrder: 3 });
    expect((await request(app).delete(`/api/v1/admin/skills/${ID}`).set(asAdmin)).status).toBe(204);
  });

  it('validates input before calling the service', async () => {
    const { app, adminSkills } = setup();
    const res = await request(app)
      .post('/api/v1/admin/skills')
      .set(asAdmin)
      .send({ ...body, proficiencyLevel: 'EXPERT' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('proficiencyLevel');
    expect(adminSkills.create).not.toHaveBeenCalled();
  });

  it.each([
    ['get', '/api/v1/admin/skills'],
    ['post', '/api/v1/admin/skills'],
    ['patch', `/api/v1/admin/skills/${ID}`],
    ['delete', `/api/v1/admin/skills/${ID}`],
  ] as const)('%s %s requires an administrator', async (method, path) => {
    const { app } = setup();
    expect((await request(app)[method](path)).status).toBe(401);
    expect((await request(app)[method](path).set(asUser)).status).toBe(403);
  });
});
