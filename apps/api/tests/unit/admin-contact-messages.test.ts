import { describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../src/generated/prisma/client.js';
import { encodeCursor } from '../../src/common/pagination/cursor.js';
import {
  type AdminContactMessageRepository,
  createAdminContactMessageRepository,
} from '../../src/modules/admin-contact-messages/admin-contact-messages.repository.js';
import { createAdminContactMessageService } from '../../src/modules/admin-contact-messages/admin-contact-messages.service.js';

const now = new Date('2026-12-01T10:00:00Z');
const msg = (id: string) => ({
  id,
  profileId: null,
  fullName: 'Jane',
  email: 'jane@example.com',
  subject: 'Hi',
  message: 'Hello',
  status: 'UNREAD' as const,
  source: 'contact-form',
  createdAt: now,
  updatedAt: now,
});
const A = '10000000-0000-4000-8000-000000000001';
const B = '10000000-0000-4000-8000-000000000002';

function setup(overrides: Partial<AdminContactMessageRepository> = {}) {
  const repository: AdminContactMessageRepository = {
    findMany: vi.fn(async () => [msg(A), msg(B)]),
    findById: vi.fn(async () => msg(A)),
    updateStatus: vi.fn(async () => ({ ...msg(A), status: 'READ' as const })),
    delete: vi.fn(async () => undefined),
    ...overrides,
  };
  return { repository, service: createAdminContactMessageService(repository) };
}

describe('admin contact message repository', () => {
  it('orders newest first and uses the native ID cursor', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const repo = createAdminContactMessageRepository({ contactMessage: { findMany } } as never);
    await repo.findMany('UNREAD', 20);
    expect(findMany).toHaveBeenLastCalledWith({ where: { status: 'UNREAD' }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 21 });
    await repo.findMany(undefined, 20, A);
    expect(findMany).toHaveBeenLastCalledWith({ where: {}, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 21, cursor: { id: A }, skip: 1 });
  });
});

describe('admin contact message service', () => {
  it('filters by status and paginates', async () => {
    const { service, repository } = setup();
    const page = await service.list({ limit: 1, status: 'UNREAD' });
    expect(repository.findMany).toHaveBeenCalledWith('UNREAD', 1, undefined);
    expect(page.items).toEqual([expect.objectContaining({ id: A, email: 'jane@example.com', message: 'Hello' })]);
    expect(page.nextCursor).toBe(encodeCursor({ id: A }));
    await service.list({ limit: 1, cursor: page.nextCursor! });
    expect(repository.findMany).toHaveBeenLastCalledWith(undefined, 1, A);
  });

  it('rejects tampered cursors', async () => {
    await expect(setup().service.list({ limit: 1, cursor: 'garbage' })).rejects.toMatchObject({ code: 'INVALID_CURSOR' });
  });

  it('retrieves, updates and deletes messages, with 404s for unknown IDs', async () => {
    const missing = new Prisma.PrismaClientKnownRequestError('x', { code: 'P2025', clientVersion: 'test' });
    expect(await setup().service.getById(A)).toMatchObject({ id: A, subject: 'Hi' });
    expect(await setup().service.updateStatus(A, 'READ')).toMatchObject({ status: 'READ' });
    await expect(setup({ findById: async () => null }).service.getById(A)).rejects.toMatchObject({ statusCode: 404 });
    await expect(setup({ updateStatus: async () => Promise.reject(missing) }).service.updateStatus(A, 'READ')).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(setup({ delete: async () => Promise.reject(missing) }).service.delete(A)).rejects.toMatchObject({ statusCode: 404 });
  });
});
