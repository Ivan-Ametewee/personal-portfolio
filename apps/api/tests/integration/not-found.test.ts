import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

const app = createApp({ NODE_ENV: 'test', FRONTEND_URL: 'http://localhost:5173' });

describe('unknown routes', () => {
  it.each(['get', 'post', 'delete'] as const)('%s returns a standard 404', async (method) => {
    const res = await request(app)[method]('/api/v1/does-not-exist/secret-path');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'The requested route does not exist.',
        requestId: expect.any(String),
      },
    });
    expect(res.text).not.toContain('secret-path');
  });
});
