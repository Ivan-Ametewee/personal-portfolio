import { describe, expect, it, vi } from 'vitest';
import type { MediaStorage } from '../../src/integrations/supabase/media-storage.js';
import type { AdminMediaRepository } from '../../src/modules/admin-media/admin-media.repository.js';
import { buildObjectPath, createAdminMediaService, sanitizeFileName } from '../../src/modules/admin-media/admin-media.service.js';

const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
const pdf = Buffer.from('%PDF-1.7\n');
const PROJECT = '550e8400-e29b-41d4-a716-446655440000';
const ADMIN_USER = '11111111-1111-4111-8111-111111111111';

function setup(overrides: { repo?: Partial<AdminMediaRepository>; storage?: Partial<MediaStorage> } = {}) {
  const repository: AdminMediaRepository = {
    projectExists: vi.fn(async () => true),
    findMany: vi.fn(async () => []),
    findById: vi.fn(async () => null),
    delete: vi.fn(async () => undefined),
    restore: vi.fn(async () => undefined),
    create: vi.fn(
      async (data) =>
        ({
          id: 'm-1',
          displayOrder: 0,
          visibility: 'PUBLIC',
          createdAt: new Date('2026-12-18T00:00:00Z'),
          updatedAt: new Date(),
          altText: null,
          caption: null,
          projectId: null,
          uploadedBy: null,
          ...data,
        }) as never,
    ),
    ...overrides.repo,
  };
  const storage: MediaStorage = {
    bucket: 'portfolio-media',
    upload: vi.fn(async () => undefined),
    remove: vi.fn(async () => undefined),
    publicUrl: (p) => `https://cdn.test/${p}`,
    ...overrides.storage,
  };
  return { repository, storage, service: createAdminMediaService(repository, storage, { maxUploadBytes: 1024 }) };
}

describe('media upload helpers', () => {
  it('sanitizes original filenames for display', () => {
    expect(sanitizeFileName('../../etc/passwd')).toBe('passwd');
    expect(sanitizeFileName('C:\\Users\\me\\shot\u0000.png')).toBe('shot.png');
    expect(sanitizeFileName('')).toBe('upload');
    expect(sanitizeFileName('a'.repeat(300))).toHaveLength(255);
  });

  it('builds server-generated object paths', () => {
    const img = { mimeType: 'image/png', extension: 'png', mediaType: 'IMAGE' } as const;
    expect(buildObjectPath(img, PROJECT, 'id')).toBe(`projects/${PROJECT}/id.png`);
    expect(buildObjectPath(img, null, 'id')).toBe('images/id.png');
    expect(buildObjectPath({ mimeType: 'application/pdf', extension: 'pdf', mediaType: 'DOCUMENT' }, null, 'id')).toBe('documents/id.pdf');
  });
});

describe('media upload service', () => {
  it('stores the file, persists its path and returns metadata', async () => {
    const { service, storage, repository } = setup();
    const dto = await service.upload({
      buffer: png,
      originalName: 'cover.png',
      declaredMimeType: 'image/png',
      altText: 'Cover',
      projectId: PROJECT,
      uploadedBy: ADMIN_USER,
    });
    const [path, body, type] = vi.mocked(storage.upload).mock.calls[0]!;
    expect(path).toMatch(new RegExp(`^projects/${PROJECT}/[0-9a-f-]{36}\\.png$`));
    expect(body).toBe(png);
    expect(type).toBe('image/png');
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        bucket: 'portfolio-media',
        storagePath: path,
        fileName: 'cover.png',
        mimeType: 'image/png',
        fileSize: BigInt(png.length),
        mediaType: 'IMAGE',
        altText: 'Cover',
        projectId: PROJECT,
        uploadedBy: ADMIN_USER,
      }),
    );
    expect(dto).toMatchObject({ id: 'm-1', objectPath: path, url: `https://cdn.test/${path}`, fileSize: png.length, altText: 'Cover' });
  });

  it('allows documents without alt text', async () => {
    const { service } = setup();
    expect((await service.upload({ buffer: pdf, originalName: 'cv.pdf', uploadedBy: ADMIN_USER })).mediaType).toBe('DOCUMENT');
  });

  it('rejects invalid files and missing image alt text before touching storage', async () => {
    const { service, storage } = setup();
    await expect(service.upload({ buffer: Buffer.from('<svg/>'), originalName: 'x.svg', uploadedBy: ADMIN_USER })).rejects.toMatchObject({
      statusCode: 415,
    });
    await expect(service.upload({ buffer: png, originalName: 'x.png', uploadedBy: ADMIN_USER })).rejects.toMatchObject({
      statusCode: 400,
      details: [{ field: 'altText' }],
    });
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('rejects unknown projects', async () => {
    const { service, storage } = setup({ repo: { projectExists: async () => false } });
    await expect(
      service.upload({ buffer: png, originalName: 'x.png', altText: 'x', projectId: PROJECT, uploadedBy: ADMIN_USER }),
    ).rejects.toMatchObject({ details: [{ field: 'projectId' }] });
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('removes the stored object when the database write fails', async () => {
    const { service, storage } = setup({ repo: { create: async () => Promise.reject(new Error('db down')) } });
    await expect(service.upload({ buffer: png, originalName: 'x.png', altText: 'x', uploadedBy: ADMIN_USER })).rejects.toMatchObject({
      code: 'DATABASE_ERROR',
    });
    expect(storage.remove).toHaveBeenCalledWith(vi.mocked(storage.upload).mock.calls[0]![0]);
  });

  it('creates no record when the storage upload fails', async () => {
    const { service, repository } = setup({ storage: { upload: async () => Promise.reject(new Error('storage down')) } });
    await expect(service.upload({ buffer: png, originalName: 'x.png', altText: 'x', uploadedBy: ADMIN_USER })).rejects.toThrow();
    expect(repository.create).not.toHaveBeenCalled();
  });
});

describe('media listing', () => {
  const row = (id: string) => ({
    id,
    projectId: null,
    bucket: 'portfolio-media',
    storagePath: `images/${id}.png`,
    fileName: 'a.png',
    mimeType: 'image/png',
    fileSize: 10n,
    altText: 'A',
    caption: null,
    mediaType: 'IMAGE' as const,
    visibility: 'PUBLIC' as const,
    displayOrder: 0,
    uploadedBy: ADMIN_USER,
    createdAt: new Date('2026-12-18T00:00:00Z'),
    updatedAt: new Date(),
  });

  it('paginates with an ID cursor and returns metadata with URLs', async () => {
    const A = '20000000-0000-4000-8000-000000000001';
    const { service, repository } = setup({ repo: { findMany: vi.fn(async () => [row(A), row('20000000-0000-4000-8000-000000000002')]) } });
    const page = await service.list({ limit: 1, projectId: PROJECT });
    expect(repository.findMany).toHaveBeenCalledWith({ projectId: PROJECT }, 1, undefined);
    expect(page.items[0]).toMatchObject({ id: A, url: `https://cdn.test/images/${A}.png`, fileSize: 10 });
    expect(page.items[0]).not.toHaveProperty('uploadedBy');
    await service.list({ limit: 1, cursor: page.nextCursor! });
    expect(repository.findMany).toHaveBeenLastCalledWith({ projectId: undefined }, 1, A);
  });
});

describe('media deletion', () => {
  const record = {
    id: 'm-1',
    projectId: PROJECT,
    bucket: 'portfolio-media',
    storagePath: 'projects/p/m-1.png',
    fileName: 'a.png',
    mimeType: 'image/png',
    fileSize: 10n,
    altText: 'A',
    caption: null,
    mediaType: 'IMAGE' as const,
    visibility: 'PUBLIC' as const,
    displayOrder: 0,
    uploadedBy: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('deletes the record, then the stored object', async () => {
    const order: string[] = [];
    const { service } = setup({
      repo: { findById: async () => record, delete: async () => void order.push('row') },
      storage: { remove: async () => void order.push('object') },
    });
    await service.delete('m-1');
    expect(order).toEqual(['row', 'object']);
  });

  it('restores the record if the storage delete fails', async () => {
    const { service, repository } = setup({
      repo: { findById: async () => record },
      storage: { remove: async () => Promise.reject(Object.assign(new Error('x'), { code: 'STORAGE_ERROR' })) },
    });
    await expect(service.delete('m-1')).rejects.toMatchObject({ code: 'STORAGE_ERROR' });
    expect(repository.restore).toHaveBeenCalledWith(record);
  });

  it('leaves storage untouched if the database delete fails', async () => {
    const { service, storage } = setup({ repo: { findById: async () => record, delete: async () => Promise.reject(new Error('db')) } });
    await expect(service.delete('m-1')).rejects.toMatchObject({ code: 'DATABASE_ERROR' });
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it('returns 404 for unknown media', async () => {
    await expect(setup().service.delete('m-1')).rejects.toMatchObject({ statusCode: 404 });
  });
});
