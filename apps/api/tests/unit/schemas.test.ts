import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { errorHandler } from '../../src/common/middleware/error-handler.js';
import { validateRequest } from '../../src/common/validation/validate-request.js';
import {
  idParamsSchema,
  SLUG_MAX_LENGTH,
  slugParamsSchema,
  slugSchema,
  uuidSchema,
} from '../../src/common/validation/schemas.js';

describe('uuidSchema', () => {
  it.each(['550e8400-e29b-41d4-a716-446655440000', '00000000-0000-4000-8000-000000000001'])('accepts %s', (v) => {
    expect(uuidSchema.safeParse(v).success).toBe(true);
  });

  it.each(['', 'abc', '550e8400-e29b-41d4-a716-44665544000', '550e8400e29b41d4a716446655440000', "1' OR '1'='1"])(
    'rejects %j',
    (v) => {
      expect(uuidSchema.safeParse(v).success).toBe(false);
    },
  );

  it('produces a consistent 400 for invalid route IDs', async () => {
    const app = express();
    app.get('/things/:id', validateRequest({ params: idParamsSchema }), (_req, res) => {
      res.json({ ok: true });
    });
    app.use(errorHandler);

    const res = await request(app).get('/things/not-a-uuid');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ field: 'id', message: 'Must be a valid UUID.' }],
    });
  });
});

describe('slugSchema', () => {
  it.each(['autodoc', 'autodoc-diagnostics-interface', 'regipay-2', 'a', 'x'.repeat(SLUG_MAX_LENGTH)])('accepts %s', (v) => {
    expect(slugSchema.safeParse(v).success).toBe(true);
  });

  it.each(['', 'AutoDoc', 'auto_doc', 'auto doc', '-auto', 'auto-', 'auto--doc', 'auto/doc', 'x'.repeat(SLUG_MAX_LENGTH + 1)])(
    'rejects %j',
    (v) => {
      expect(slugSchema.safeParse(v).success).toBe(false);
    },
  );

  it('wraps slug route params', () => {
    expect(slugParamsSchema.safeParse({ slug: 'regipay' }).success).toBe(true);
    expect(slugParamsSchema.safeParse({ slug: 'Bad Slug' }).success).toBe(false);
  });
});
