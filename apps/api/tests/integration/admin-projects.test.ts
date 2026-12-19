import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import type { AdminProjectService } from '../../src/modules/admin-projects/admin-projects.service.js';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

const body = { title: 'Example', slug: 'example', shortDescription: 'Short.', overview: 'Overview.' };

function setup(overrides: Record<string, unknown> = {}) {
  const adminProjects = { create: vi.fn(async () => ({ id: 'p-1', slug: 'example' })), ...overrides } as unknown as AdminProjectService;
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminProjects }), adminProjects };
}

describe('POST /api/v1/admin/projects', () => {
  it('lets an active administrator create a project (201)', async () => {
    const { app, adminProjects } = setup();
    const res = await request(app).post('/api/v1/admin/projects').set(asAdmin).send(body);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ success: true, data: { id: 'p-1', slug: 'example' } });
    expect(adminProjects.create).toHaveBeenCalledWith(body);
  });

  it('rejects public visitors (401) and non-admins (403) without creating anything', async () => {
    const { app, adminProjects } = setup();
    expect((await request(app).post('/api/v1/admin/projects').send(body)).status).toBe(401);
    expect((await request(app).post('/api/v1/admin/projects').set(asUser).send(body)).status).toBe(403);
    expect(adminProjects.create).not.toHaveBeenCalled();
  });

  it('returns 409 for a duplicate slug', async () => {
    const { app } = setup({ create: async () => Promise.reject(AppError.conflict('A project with this slug already exists.')) });
    const res = await request(app).post('/api/v1/admin/projects').set(asAdmin).send(body);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('returns 400 with field details for invalid input', async () => {
    const { app, adminProjects } = setup();
    const res = await request(app)
      .post('/api/v1/admin/projects')
      .set(asAdmin)
      .send({ ...body, slug: 'Bad Slug', title: '' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d: { field: string }) => d.field).sort()).toEqual(['slug', 'title']);
    expect(adminProjects.create).not.toHaveBeenCalled();
  });
});

describe('GET /api/v1/admin/projects', () => {
  const page = { items: [{ id: 'p-1', published: false }], nextCursor: null };

  it('returns published and unpublished projects to administrators with filters', async () => {
    const list = vi.fn(async () => page);
    const { app } = setup({ list });
    const res = await request(app).get('/api/v1/admin/projects?published=false&status=ARCHIVED&limit=5').set(asAdmin);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(page);
    expect(list).toHaveBeenCalledWith({ published: false, status: 'ARCHIVED', limit: 5 });
  });

  it('rejects invalid filters', async () => {
    const { app } = setup({ list: vi.fn() });
    expect((await request(app).get('/api/v1/admin/projects?published=maybe').set(asAdmin)).status).toBe(400);
  });

  it('is not accessible to public visitors or non-admins', async () => {
    const { app } = setup({ list: vi.fn(async () => page) });
    expect((await request(app).get('/api/v1/admin/projects')).status).toBe(401);
    expect((await request(app).get('/api/v1/admin/projects').set(asUser)).status).toBe(403);
  });
});

describe('GET /api/v1/admin/projects/:id', () => {
  const ID = '550e8400-e29b-41d4-a716-446655440000';

  it('returns the project by UUID to an administrator', async () => {
    const getById = vi.fn(async () => ({ id: ID, published: false }));
    const { app } = setup({ getById });
    const res = await request(app).get(`/api/v1/admin/projects/${ID}`).set(asAdmin);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: ID, published: false });
    expect(getById).toHaveBeenCalledWith(ID);
  });

  it('returns 400 for an invalid UUID before querying', async () => {
    const getById = vi.fn();
    const { app } = setup({ getById });
    const res = await request(app).get('/api/v1/admin/projects/not-a-uuid').set(asAdmin);
    expect(res.status).toBe(400);
    expect(getById).not.toHaveBeenCalled();
  });

  it('returns 404 for an unknown project', async () => {
    const { app } = setup({ getById: async () => Promise.reject(AppError.notFound('Project not found.')) });
    expect((await request(app).get(`/api/v1/admin/projects/${ID}`).set(asAdmin)).status).toBe(404);
  });

  it('requires an administrator', async () => {
    const { app } = setup({ getById: vi.fn() });
    expect((await request(app).get(`/api/v1/admin/projects/${ID}`).set(asUser)).status).toBe(403);
  });
});

describe('PATCH /api/v1/admin/projects/:id', () => {
  const ID = '550e8400-e29b-41d4-a716-446655440000';

  it('updates a project and returns the admin representation', async () => {
    const update = vi.fn(async () => ({ id: ID, shortDescription: 'Updated.', featured: true }));
    const { app } = setup({ update });
    const res = await request(app).patch(`/api/v1/admin/projects/${ID}`).set(asAdmin).send({ shortDescription: 'Updated.', featured: true });
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: ID, shortDescription: 'Updated.', featured: true });
    expect(update).toHaveBeenCalledWith(ID, { shortDescription: 'Updated.', featured: true });
  });

  it.each([
    ['an empty body', {}],
    ['published (use publish endpoints)', { published: true }],
    ['an invalid field', { slug: 'Bad Slug' }],
  ])('returns the standard 400 error for %s', async (_label, body) => {
    const update = vi.fn();
    const { app } = setup({ update });
    const res = await request(app).patch(`/api/v1/admin/projects/${ID}`).set(asAdmin).send(body);
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, error: { code: 'VALIDATION_ERROR', requestId: expect.any(String) } });
    expect(update).not.toHaveBeenCalled();
  });

  it('surfaces service errors such as slug conflicts', async () => {
    const { app } = setup({ update: async () => Promise.reject(AppError.conflict('A project with this slug already exists.')) });
    expect((await request(app).patch(`/api/v1/admin/projects/${ID}`).set(asAdmin).send({ slug: 'taken' })).status).toBe(409);
  });

  it('requires an administrator', async () => {
    const { app } = setup({ update: vi.fn() });
    expect((await request(app).patch(`/api/v1/admin/projects/${ID}`).send({ title: 'X' })).status).toBe(401);
  });
});

describe('DELETE /api/v1/admin/projects/:id', () => {
  const ID = '550e8400-e29b-41d4-a716-446655440000';

  it('returns 204 with no body on success', async () => {
    const del = vi.fn(async () => undefined);
    const { app } = setup({ delete: del });
    const res = await request(app).delete(`/api/v1/admin/projects/${ID}`).set(asAdmin);
    expect(res.status).toBe(204);
    expect(res.text).toBe('');
    expect(del).toHaveBeenCalledWith(ID);
  });

  it('returns 404 for an unknown project and 400 for a bad UUID', async () => {
    const { app } = setup({ delete: async () => Promise.reject(AppError.notFound('Project not found.')) });
    expect((await request(app).delete(`/api/v1/admin/projects/${ID}`).set(asAdmin)).status).toBe(404);
    expect((await request(app).delete('/api/v1/admin/projects/nope').set(asAdmin)).status).toBe(400);
  });

  it('requires an administrator', async () => {
    const del = vi.fn();
    const { app } = setup({ delete: del });
    expect((await request(app).delete(`/api/v1/admin/projects/${ID}`).set(asUser)).status).toBe(403);
    expect(del).not.toHaveBeenCalled();
  });
});

describe('POST /api/v1/admin/projects/:id/publish', () => {
  const ID = '550e8400-e29b-41d4-a716-446655440000';

  it('publishes for administrators only', async () => {
    const publish = vi.fn(async () => ({ id: ID, published: true }));
    const { app } = setup({ publish });
    expect((await request(app).post(`/api/v1/admin/projects/${ID}/publish`)).status).toBe(401);
    expect((await request(app).post(`/api/v1/admin/projects/${ID}/publish`).set(asUser)).status).toBe(403);
    expect(publish).not.toHaveBeenCalled();
    const res = await request(app).post(`/api/v1/admin/projects/${ID}/publish`).set(asAdmin);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: ID, published: true });
  });
});

describe('POST /api/v1/admin/projects/:id/unpublish', () => {
  const ID = '550e8400-e29b-41d4-a716-446655440000';

  it('unpublishes for administrators only', async () => {
    const unpublish = vi.fn(async () => ({ id: ID, published: false }));
    const { app } = setup({ unpublish });
    expect((await request(app).post(`/api/v1/admin/projects/${ID}/unpublish`).set(asUser)).status).toBe(403);
    const res = await request(app).post(`/api/v1/admin/projects/${ID}/unpublish`).set(asAdmin);
    expect(res.status).toBe(200);
    expect(res.body.data.published).toBe(false);
    expect(unpublish).toHaveBeenCalledTimes(1);
  });
});

describe('POST /api/v1/admin/projects/:id/archive', () => {
  const ID = '550e8400-e29b-41d4-a716-446655440000';

  it('archives for administrators only', async () => {
    const archive = vi.fn(async () => ({ id: ID, status: 'ARCHIVED' }));
    const { app } = setup({ archive });
    expect((await request(app).post(`/api/v1/admin/projects/${ID}/archive`)).status).toBe(401);
    const res = await request(app).post(`/api/v1/admin/projects/${ID}/archive`).set(asAdmin);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ARCHIVED');
  });
});
