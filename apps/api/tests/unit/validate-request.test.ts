import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { errorHandler } from '../../src/common/middleware/error-handler.js';
import { validateRequest } from '../../src/common/validation/validate-request.js';

const app = express();
app.use(express.json());
app.post(
  '/items/:id',
  validateRequest({
    params: z.object({ id: z.string().min(3) }),
    query: z.object({ limit: z.coerce.number().int().max(10).default(5) }),
    body: z.object({ email: z.email(), name: z.string().trim().min(1) }),
  }),
  (req, res) => {
    res.json(req.validated);
  },
);
app.use(errorHandler);

describe('validateRequest', () => {
  it('exposes parsed values with coercion, trimming and defaults', async () => {
    const res = await request(app).post('/items/abc').send({ email: 'a@b.co', name: '  Jo  ' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ params: { id: 'abc' }, query: { limit: 5 }, body: { email: 'a@b.co', name: 'Jo' } });
  });

  it('coerces query strings', async () => {
    const res = await request(app).post('/items/abc?limit=7').send({ email: 'a@b.co', name: 'Jo' });
    expect(res.body.query).toEqual({ limit: 7 });
  });

  it('rejects invalid input with 400 and identifies every invalid field', async () => {
    const res = await request(app).post('/items/ab?limit=50').send({ email: 'nope', name: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const fields = res.body.error.details.map((d: { field: string }) => d.field).sort();
    expect(fields).toEqual(['email', 'id', 'limit', 'name']);
  });

  it('rejects a missing body', async () => {
    const res = await request(app).post('/items/abc');
    expect(res.status).toBe(400);
  });
});
