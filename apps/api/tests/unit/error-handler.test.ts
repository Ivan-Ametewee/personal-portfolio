import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import { errorHandler } from '../../src/common/middleware/error-handler.js';
import { requestId } from '../../src/common/middleware/request-id.js';

function appThrowing(error: unknown) {
  const app = express();
  app.use(requestId);
  app.use(express.json({ limit: '1kb' }));
  app.all('/boom', () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  it('returns the standard response for application errors', async () => {
    const res = await request(appThrowing(AppError.validation([{ field: 'email', message: 'Invalid' }])))
      .get('/boom')
      .set('X-Request-Id', 'req-1');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The request contains invalid fields.',
        details: [{ field: 'email', message: 'Invalid' }],
        requestId: 'req-1',
      },
    });
  });

  it('omits details when there are none', async () => {
    const res = await request(appThrowing(AppError.notFound())).get('/boom');
    expect(res.status).toBe(404);
    expect(res.body.error).not.toHaveProperty('details');
    expect(res.body.error.requestId).toEqual(expect.any(String));
  });

  it('hides unexpected errors behind a generic 500', async () => {
    const res = await request(appThrowing(new Error('db password is hunter2'))).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(res.body)).not.toMatch(/hunter2|stack|at /);
  });

  it('maps malformed JSON to a 400 validation error', async () => {
    const res = await request(appThrowing(null))
      .post('/boom')
      .set('Content-Type', 'application/json')
      .send('{"bad"');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('maps oversized bodies to 413', async () => {
    const res = await request(appThrowing(null))
      .post('/boom')
      .send({ data: 'x'.repeat(2000) });
    expect(res.status).toBe(413);
    expect(res.body.success).toBe(false);
  });
});
