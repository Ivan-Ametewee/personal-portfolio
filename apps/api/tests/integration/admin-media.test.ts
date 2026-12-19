import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import type { MediaStorage } from '../../src/integrations/supabase/media-storage.js';
import { createAdminMediaService } from '../../src/modules/admin-media/admin-media.service.js';
import { asAdmin, asUser, fakeAdmin, fakeAuth } from '../helpers/admin-auth.js';
import { createTestApp } from '../helpers/test-app.js';

const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
const PROJECT = '550e8400-e29b-41d4-a716-446655440000';
const MAX = 64;

function setup() {
  const create = vi.fn(async (data: Record<string, unknown>) => ({
    id: 'm-1',
    displayOrder: 0,
    visibility: 'PUBLIC',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
  }));
  const storage: MediaStorage = {
    bucket: 'portfolio-media',
    upload: vi.fn(async () => undefined),
    remove: vi.fn(async () => undefined),
    publicUrl: (p) => `https://cdn.test/${p}`,
  };
  const adminMedia = createAdminMediaService(
    { projectExists: async () => true, create: create as never, findMany: vi.fn(), findById: vi.fn(), delete: vi.fn(), restore: vi.fn() },
    storage,
    { maxUploadBytes: MAX },
  );
  return { app: createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminMedia }), create, storage };
}

describe('POST /api/v1/admin/media', () => {
  it('accepts a valid multipart image upload and returns metadata (201)', async () => {
    const { app, create } = setup();
    const res = await request(app)
      .post('/api/v1/admin/media')
      .set(asAdmin)
      .field('altText', 'Dashboard screenshot')
      .field('projectId', PROJECT)
      .attach('file', png, { filename: 'shot.png', contentType: 'image/png' });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      id: 'm-1',
      bucket: 'portfolio-media',
      mimeType: 'image/png',
      altText: 'Dashboard screenshot',
      projectId: PROJECT,
    });
    expect(res.body.data.url).toBe(`https://cdn.test/${res.body.data.objectPath}`);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ uploadedBy: 'admin-user', fileName: 'shot.png' }));
  });

  it('rejects files whose content is not a supported type (415)', async () => {
    const { app, storage } = setup();
    const res = await request(app)
      .post('/api/v1/admin/media')
      .set(asAdmin)
      .field('altText', 'x')
      .attach('file', Buffer.from('<svg onload=alert(1)>'), { filename: 'evil.png', contentType: 'image/png' });
    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('INVALID_FILE_TYPE');
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('rejects files over the size limit (413)', async () => {
    const { app } = setup();
    const big = Buffer.concat([png, Buffer.alloc(MAX)]);
    const res = await request(app).post('/api/v1/admin/media').set(asAdmin).field('altText', 'x').attach('file', big, 'big.png');
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('FILE_TOO_LARGE');
  });

  it('requires a file, valid fields and image alt text', async () => {
    const { app } = setup();
    expect((await request(app).post('/api/v1/admin/media').set(asAdmin).field('altText', 'x')).status).toBe(400);
    expect((await request(app).post('/api/v1/admin/media').set(asAdmin).field('projectId', 'nope').attach('file', png, 'a.png')).status).toBe(400);
    expect((await request(app).post('/api/v1/admin/media').set(asAdmin).field('bucket', 'other').attach('file', png, 'a.png')).status).toBe(400);
    const noAlt = await request(app).post('/api/v1/admin/media').set(asAdmin).attach('file', png, 'a.png');
    expect(noAlt.body.error.details).toEqual([{ field: 'altText', message: 'Alternative text is required for images.' }]);
  });

  it('rejects a second file field', async () => {
    const { app } = setup();
    const res = await request(app).post('/api/v1/admin/media').set(asAdmin).attach('file', png, 'a.png').attach('other', png, 'b.png');
    expect(res.status).toBe(400);
  });

  it('requires administrator access', async () => {
    const { app, storage } = setup();
    expect((await request(app).post('/api/v1/admin/media').attach('file', png, 'a.png')).status).toBe(401);
    expect((await request(app).post('/api/v1/admin/media').set(asUser).attach('file', png, 'a.png')).status).toBe(403);
    expect(storage.upload).not.toHaveBeenCalled();
  });
});

describe('GET /api/v1/admin/media', () => {
  it('lists media for administrators with pagination parameters', async () => {
    const list = vi.fn(async () => ({ items: [], nextCursor: null }));
    const app = createTestApp({ auth: fakeAuth, admin: fakeAdmin, adminMedia: { maxUploadBytes: 1, upload: vi.fn(), list } } as never);
    const res = await request(app).get(`/api/v1/admin/media?limit=10&projectId=${PROJECT}`).set(asAdmin);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ items: [], nextCursor: null });
    expect(list).toHaveBeenCalledWith({ limit: 10, projectId: PROJECT });
    expect((await request(app).get('/api/v1/admin/media?limit=0').set(asAdmin)).status).toBe(400);
    expect((await request(app).get('/api/v1/admin/media').set(asUser)).status).toBe(403);
  });
});

describe('DELETE /api/v1/admin/media/:id', () => {
  const ID = '30000000-0000-4000-8000-000000000001';

  it('deletes for administrators only and returns 204', async () => {
    const del = vi.fn(async () => undefined);
    const app = createTestApp({
      auth: fakeAuth,
      admin: fakeAdmin,
      adminMedia: { maxUploadBytes: 1, upload: vi.fn(), list: vi.fn(), delete: del },
    } as never);
    expect((await request(app).delete(`/api/v1/admin/media/${ID}`).set(asUser)).status).toBe(403);
    expect((await request(app).delete('/api/v1/admin/media/nope').set(asAdmin)).status).toBe(400);
    const res = await request(app).delete(`/api/v1/admin/media/${ID}`).set(asAdmin);
    expect(res.status).toBe(204);
    expect(del).toHaveBeenCalledWith(ID);
  });
});
