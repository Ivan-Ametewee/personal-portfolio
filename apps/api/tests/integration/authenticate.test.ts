import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import { authenticate, extractBearerToken } from '../../src/common/middleware/authenticate.js';
import { errorHandler } from '../../src/common/middleware/error-handler.js';
import { requestId } from '../../src/common/middleware/request-id.js';
import type { TokenVerifier } from '../../src/modules/auth/token-verifier.js';

function appWith(verifier: TokenVerifier) {
  const app = express();
  app.use(requestId);
  app.get('/protected', authenticate(verifier), (req, res) => {
    res.json({ auth: req.auth });
  });
  app.use(errorHandler);
  return app;
}

const verifier: TokenVerifier = {
  verify: vi.fn(async (token: string) => {
    if (token === 'good') return { userId: 'user-1', email: 'a@example.com' };
    throw AppError.unauthorized('Invalid or expired access token.');
  }),
};

describe('extractBearerToken', () => {
  it.each([
    ['Bearer abc.def', 'abc.def'],
    ['bearer abc', 'abc'],
    ['Bearer   abc  ', 'abc'],
    ['Basic abc', undefined],
    ['Bearer', undefined],
    ['Bearer a b', undefined],
    [undefined, undefined],
  ])('%s -> %s', (header, expected) => {
    expect(extractBearerToken(header)).toBe(expected);
  });
});

describe('authenticate middleware', () => {
  const app = appWith(verifier);

  it('returns 401 when the token is missing', async () => {
    const res = await request(app).get('/protected');
    expect(res.status).toBe(401);
    expect(res.body.error).toMatchObject({ code: 'UNAUTHORIZED' });
    expect(verifier.verify).not.toHaveBeenCalled();
  });

  it('returns 401 for a non-bearer scheme', async () => {
    expect((await request(app).get('/protected').set('Authorization', 'Basic dXNlcjpwYXNz')).status).toBe(401);
  });

  it('returns 401 when the token is invalid', async () => {
    const res = await request(app).get('/protected').set('Authorization', 'Bearer bad');
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Invalid or expired access token.');
  });

  it('attaches the verified identity to the request', async () => {
    const res = await request(app).get('/protected').set('Authorization', 'Bearer good');
    expect(res.status).toBe(200);
    expect(res.body.auth).toEqual({ userId: 'user-1', email: 'a@example.com' });
  });
});
