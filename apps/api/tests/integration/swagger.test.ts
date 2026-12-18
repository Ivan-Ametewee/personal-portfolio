import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { docsEnabled } from '../../src/docs/swagger.js';
import { createTestApp } from '../helpers/test-app.js';

describe('API documentation', () => {
  it('serves the OpenAPI JSON and Swagger UI when enabled', async () => {
    const app = createTestApp({}, { API_DOCS_ENABLED: true });
    const json = await request(app).get('/api-docs.json');
    expect(json.status).toBe(200);
    expect(json.body).toMatchObject({ openapi: '3.1.0', info: { title: 'Personal Portfolio API' } });
    expect(json.body.paths['/api/v1/admin/me'].get.security).toEqual([{ bearerAuth: [] }]);
    const ui = await request(app).get('/api-docs/');
    expect(ui.status).toBe(200);
    expect(ui.text).toContain('swagger-ui');
  });

  it('returns 404 for the docs routes when disabled', async () => {
    const app = createTestApp({}, { API_DOCS_ENABLED: false });
    expect((await request(app).get('/api-docs.json')).status).toBe(404);
    expect((await request(app).get('/api-docs/')).status).toBe(404);
  });

  it('defaults to disabled in production and enabled elsewhere', () => {
    expect(docsEnabled({ NODE_ENV: 'production' })).toBe(false);
    expect(docsEnabled({ NODE_ENV: 'development' })).toBe(true);
    expect(docsEnabled({ NODE_ENV: 'production', API_DOCS_ENABLED: true })).toBe(true);
    expect(docsEnabled({ NODE_ENV: 'development', API_DOCS_ENABLED: false })).toBe(false);
  });
});
