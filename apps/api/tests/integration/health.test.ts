import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createHealthService } from '../../src/modules/health/health.service.js';
import { createTestApp } from '../helpers/test-app.js';

const app = createTestApp();

describe('GET /api/v1/health', () => {
  it('returns 200 with the service identity', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toEqual({
      success: true,
      data: { status: 'ok', service: 'personal-portfolio-api' },
    });
  });

  it('is only served under the version prefix', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/v1/health/ready', () => {
  it('returns 200 when the database responds', async () => {
    const res = await request(createTestApp({ health: createHealthService(async () => 1) })).get('/api/v1/health/ready');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { status: 'ready', dependencies: { database: 'up' } } });
  });

  it('returns 503 without exposing connection details when the database fails', async () => {
    const failing = createHealthService(async () => {
      throw new Error("Can't reach database server at db.abcd.supabase.co:5432 (postgresql://postgres:secret@...)");
    });
    const res = await request(createTestApp({ health: failing })).get('/api/v1/health/ready');
    expect(res.status).toBe(503);
    expect(res.body.error).toMatchObject({ code: 'DATABASE_ERROR', message: 'A required dependency is unavailable.' });
    expect(res.text).not.toMatch(/supabase|postgresql|secret|5432/);
  });

  it('returns 503 when the database check hangs', async () => {
    const hanging = createHealthService(() => new Promise(() => {}), 20);
    const res = await request(createTestApp({ health: hanging })).get('/api/v1/health/ready');
    expect(res.status).toBe(503);
  });

  it('keeps liveness independent of the database', async () => {
    const failing = createHealthService(async () => {
      throw new Error('down');
    });
    expect((await request(createTestApp({ health: failing })).get('/api/v1/health')).status).toBe(200);
  });
});
