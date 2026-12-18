import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { PUBLIC_PROJECT_WHERE } from '../../src/modules/projects/projects.repository.js';
import { createTechnologyRepository } from '../../src/modules/technologies/technologies.repository.js';
import { createTechnologyService } from '../../src/modules/technologies/technologies.service.js';
import { technologyRow } from '../helpers/project-fixtures.js';
import { createTestApp } from '../helpers/test-app.js';

const PROJECT_ID = '550e8400-e29b-41d4-a716-446655440000';

function setup() {
  const findPublic = vi.fn(async () => [technologyRow]);
  return { app: createTestApp({ technologies: createTechnologyService({ findPublic }) }), findPublic };
}

describe('GET /api/v1/technologies', () => {
  it('returns the public technology catalogue', async () => {
    const { app, findPublic } = setup();
    const res = await request(app).get('/api/v1/technologies');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toEqual([{ id: technologyRow.id, name: 'React', slug: 'react', category: 'FRONTEND' }]);
    expect(findPublic).toHaveBeenCalledWith(undefined);
  });

  it('filters by project and validates the project ID', async () => {
    const { app, findPublic } = setup();
    await request(app).get(`/api/v1/technologies?projectId=${PROJECT_ID}`);
    expect(findPublic).toHaveBeenCalledWith(PROJECT_ID);
    expect((await request(app).get('/api/v1/technologies?projectId=abc')).status).toBe(400);
    expect((await request(app).get('/api/v1/technologies?other=1')).status).toBe(400);
  });

  it('queries distinct technologies linked to public projects only', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const repo = createTechnologyRepository({ technology: { findMany } } as never);
    await repo.findPublic();
    expect(findMany.mock.calls[0]![0].where).toEqual({ projects: { some: { project: PUBLIC_PROJECT_WHERE } } });
    await repo.findPublic(PROJECT_ID);
    expect(findMany.mock.calls[1]![0].where).toEqual({
      projects: { some: { project: { AND: [PUBLIC_PROJECT_WHERE, { id: PROJECT_ID }] } } },
    });
  });
});
