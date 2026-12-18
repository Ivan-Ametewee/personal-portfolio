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
    const res = await request(app).post('/api/v1/admin/projects').set(asAdmin).send({ ...body, slug: 'Bad Slug', title: '' });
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
