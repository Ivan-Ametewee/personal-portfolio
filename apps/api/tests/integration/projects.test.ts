import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { encodeCursor } from '../../src/common/pagination/cursor.js';
import type { ProjectRepository } from '../../src/modules/projects/projects.repository.js';
import { createProjectService } from '../../src/modules/projects/projects.service.js';
import { detailRecord, resolveUrl, summaryRecord } from '../helpers/project-fixtures.js';
import { createTestApp } from '../helpers/test-app.js';

const ids = ['00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-00000000000c'];
const rows = ids.map((id, i) => summaryRecord({ id, slug: `project-${i}`, displayOrder: i }));

function appWith(repo: Partial<ProjectRepository>) {
  const repository: ProjectRepository = {
    findPublished: vi.fn(async () => []),
    findFeatured: vi.fn(async () => []),
    findPublishedBySlug: vi.fn(async () => null),
    ...repo,
  };
  return { app: createTestApp({ projects: createProjectService(repository, resolveUrl) }), repository };
}

describe('GET /api/v1/projects', () => {
  it('returns published project summaries in the collection format', async () => {
    const { app } = appWith({ findPublished: async () => rows.slice(0, 2) });
    const res = await request(app).get('/api/v1/projects');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.nextCursor).toBeNull();
    expect(res.body.data.items.map((p: { slug: string }) => p.slug)).toEqual(['project-0', 'project-1']);
    expect(res.body.data.items[0]).not.toHaveProperty('published');
  });

  it('paginates with limit and an opaque cursor', async () => {
    const findPublished = vi.fn(async () => rows);
    const { app } = appWith({ findPublished });
    const res = await request(app).get('/api/v1/projects?limit=2');
    expect(res.body.data.items).toHaveLength(2);
    expect(findPublished).toHaveBeenLastCalledWith({}, 2, undefined);

    const next = res.body.data.nextCursor as string;
    expect(next).toBe(encodeCursor({ displayOrder: 1, id: ids[1] }));
    await request(app).get(`/api/v1/projects?limit=2&cursor=${next}`);
    expect(findPublished).toHaveBeenLastCalledWith({}, 2, { displayOrder: 1, id: ids[1] });
  });

  it('passes supported filters to the repository', async () => {
    const findPublished = vi.fn(async () => []);
    const { app } = appWith({ findPublished });
    const res = await request(app).get('/api/v1/projects?category=software&featured=true&status=COMPLETED&technology=react&search=%20auto%20');
    expect(res.status).toBe(200);
    expect(findPublished).toHaveBeenCalledWith(
      { category: 'software', featured: true, status: 'COMPLETED', technology: 'react', search: 'auto' },
      20,
      undefined,
    );
  });

  it.each([
    ['limit=0', 'limit'],
    ['limit=101', 'limit'],
    ['featured=yes', 'featured'],
    ['status=DONE', 'status'],
    ['category=Bad%20Slug', 'category'],
    ['search=', 'search'],
    ['unknown=1', 'query'],
  ])('rejects invalid query %s with 400', async (qs, field) => {
    const { app, repository } = appWith({});
    const res = await request(app).get(`/api/v1/projects?${qs}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details[0].field).toBe(field);
    expect(repository.findPublished).not.toHaveBeenCalled();
  });

  it('rejects a tampered cursor with INVALID_CURSOR', async () => {
    const { app } = appWith({});
    const res = await request(app).get(`/api/v1/projects?cursor=${encodeCursor({ id: 'x' })}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_CURSOR');
  });
});

describe('GET /api/v1/projects/featured', () => {
  it('returns featured projects using the summary representation', async () => {
    const { app, repository } = appWith({ findFeatured: async () => [rows[0]!] });
    const res = await request(app).get('/api/v1/projects/featured');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { items: [expect.objectContaining({ slug: 'project-0', featured: true })] } });
    expect(Object.keys(res.body.data.items[0]).sort()).toEqual([
      'category',
      'coverImage',
      'endDate',
      'featured',
      'id',
      'shortDescription',
      'slug',
      'startDate',
      'status',
      'technologies',
      'title',
    ]);
    expect(repository.findPublished).not.toHaveBeenCalled();
  });

  it('returns a valid empty collection', async () => {
    const { app } = appWith({});
    const res = await request(app).get('/api/v1/projects/featured');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { items: [] } });
  });
});

describe('GET /api/v1/projects/:slug', () => {
  it('returns 200 with the project detail for a published slug', async () => {
    const findPublishedBySlug = vi.fn(async () => detailRecord());
    const { app } = appWith({ findPublishedBySlug });
    const res = await request(app).get('/api/v1/projects/sample-project');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ slug: 'sample-project', overview: 'Overview.', features: [expect.any(Object)] });
    expect(findPublishedBySlug).toHaveBeenCalledWith('sample-project');
  });

  it('returns 404 for unknown or unpublished slugs', async () => {
    const { app } = appWith({ findPublishedBySlug: async () => null });
    const res = await request(app).get('/api/v1/projects/dev-sample-draft');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatchObject({ code: 'NOT_FOUND', message: 'Project not found.' });
  });

  it('rejects malformed slugs with 400 before querying', async () => {
    const { app, repository } = appWith({});
    const res = await request(app).get('/api/v1/projects/Not_A_Slug');
    expect(res.status).toBe(400);
    expect(repository.findPublishedBySlug).not.toHaveBeenCalled();
  });

  it('does not treat "featured" as a slug', async () => {
    const { app, repository } = appWith({});
    await request(app).get('/api/v1/projects/featured');
    expect(repository.findFeatured).toHaveBeenCalled();
    expect(repository.findPublishedBySlug).not.toHaveBeenCalled();
  });
});
