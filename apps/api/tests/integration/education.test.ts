import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createEducationService } from '../../src/modules/education/education.service.js';
import { educationRow } from '../helpers/content-fixtures.js';
import { createTestApp } from '../helpers/test-app.js';

const appWith = (rows: ReturnType<typeof educationRow>[]) =>
  createTestApp({ education: createEducationService({ findPublished: async () => rows }) });

describe('GET /api/v1/education', () => {
  it('returns education records', async () => {
    const res = await request(appWith([educationRow()])).get('/api/v1/education');
    expect(res.status).toBe(200);
    expect(res.body.data.items[0]).toMatchObject({ institution: 'Example University', startDate: '2022-01-01', endDate: '2025-09-01' });
  });

  it('returns an empty collection when there are no records', async () => {
    const res = await request(appWith([])).get('/api/v1/education');
    expect(res.body).toEqual({ success: true, data: { items: [] } });
  });
});
