import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createContactMessageService } from '../../src/modules/contact-messages/contact-messages.service.js';
import { createTestApp } from '../helpers/test-app.js';

const valid = { fullName: 'Jane Doe', email: 'jane@example.com', subject: 'Project enquiry', message: 'Hello.' };

function setup() {
  const create = vi.fn(async () => ({ id: 'a3bb189e-8bf9-3888-9912-ace4e6543002' }));
  return { app: createTestApp({ contactMessages: createContactMessageService({ create }) }), create };
}

describe('POST /api/v1/contact-messages', () => {
  it('returns 201 with a minimal receipt for a valid submission', async () => {
    const { app, create } = setup();
    const res = await request(app)
      .post('/api/v1/contact-messages')
      .send({ ...valid, fullName: '  Jane Doe ' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      success: true,
      data: { id: 'a3bb189e-8bf9-3888-9912-ace4e6543002', status: 'RECEIVED', message: 'Your message has been received.' },
    });
    expect(create).toHaveBeenCalledWith(valid);
  });

  it('returns 400 with field details for an invalid submission', async () => {
    const { app, create } = setup();
    const res = await request(app)
      .post('/api/v1/contact-messages')
      .send({ ...valid, email: 'nope', message: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d: { field: string }) => d.field).sort()).toEqual(['email', 'message']);
    expect(create).not.toHaveBeenCalled();
  });

  it('rejects attempts to set the message status', async () => {
    const { app, create } = setup();
    const res = await request(app)
      .post('/api/v1/contact-messages')
      .send({ ...valid, status: 'READ' });
    expect(res.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('contact submission rate limiting', () => {
  it('returns 429 in the standard error format once the configurable limit is exceeded', async () => {
    const create = vi.fn(async () => ({ id: 'a3bb189e-8bf9-3888-9912-ace4e6543002' }));
    const app = createTestApp(
      { contactMessages: createContactMessageService({ create }) },
      { CONTACT_RATE_LIMIT_MAX: 2, CONTACT_RATE_LIMIT_WINDOW_MS: 60_000 },
    );
    const send = () => request(app).post('/api/v1/contact-messages').send(valid);

    expect((await send()).status).toBe(201);
    const second = await send();
    expect(second.status).toBe(201);
    expect(second.headers['ratelimit-policy']).toBeDefined();

    const blocked = await send();
    expect(blocked.status).toBe(429);
    expect(blocked.body).toMatchObject({ success: false, error: { code: 'RATE_LIMIT_EXCEEDED', requestId: expect.any(String) } });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('does not limit other endpoints', async () => {
    const app = createTestApp({}, { CONTACT_RATE_LIMIT_MAX: 1 });
    for (let i = 0; i < 3; i++) expect((await request(app).get('/api/v1/health')).status).toBe(200);
  });
});
