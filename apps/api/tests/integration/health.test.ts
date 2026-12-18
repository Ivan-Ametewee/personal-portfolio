import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

const app = createApp({ NODE_ENV: 'test', FRONTEND_URL: 'http://localhost:5173' });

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
