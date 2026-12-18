import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createExperienceService } from '../../src/modules/experience/experience.service.js';
import { experienceRow } from '../helpers/content-fixtures.js';
import { createTestApp } from '../helpers/test-app.js';

const appWith = (rows: ReturnType<typeof experienceRow>[]) =>
  createTestApp({ experience: createExperienceService({ findPublished: async () => rows }) });

describe('GET /api/v1/experience', () => {
  it('returns experience records with consistently serialized dates', async () => {
    const res = await request(appWith([experienceRow()])).get('/api/v1/experience');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0]).toMatchObject({ startDate: '2025-11-01', endDate: null, current: true });
  });

  it('returns an empty collection when there are no records', async () => {
    const res = await request(appWith([])).get('/api/v1/experience');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { items: [] } });
  });
});
