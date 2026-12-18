import { describe, expect, it, vi } from 'vitest';
import type { AdminProfile } from '../../src/generated/prisma/client.js';
import { createAdminRepository } from '../../src/modules/admin/admin.repository.js';
import { createAdminService } from '../../src/modules/admin/admin.service.js';

const identity = { userId: '11111111-1111-4111-8111-111111111111', email: 'admin@example.com' };
const adminRow = (overrides: Partial<AdminProfile> = {}): AdminProfile => ({
  id: 'a0000000-0000-4000-8000-000000000001',
  authUserId: identity.userId,
  role: 'ADMIN',
  active: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('admin repository', () => {
  it('looks up administrators by Supabase Auth user ID', async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    await createAdminRepository({ adminProfile: { findUnique } } as never).findByAuthUserId(identity.userId);
    expect(findUnique).toHaveBeenCalledWith({ where: { authUserId: identity.userId } });
  });
});

describe('admin service', () => {
  it('resolves an active administrator', async () => {
    const findByAuthUserId = vi.fn(async () => adminRow());
    const admin = await createAdminService({ findByAuthUserId }).resolve(identity);
    expect(admin).toEqual({
      id: 'a0000000-0000-4000-8000-000000000001',
      authUserId: identity.userId,
      email: 'admin@example.com',
      role: 'ADMIN',
    });
    expect(findByAuthUserId).toHaveBeenCalledWith(identity.userId);
  });

  it.each([
    ['missing', null],
    ['inactive', adminRow({ active: false })],
  ])('rejects a %s administrator with 403', async (_label, row) => {
    await expect(createAdminService({ findByAuthUserId: async () => row }).resolve(identity)).rejects.toMatchObject({
      statusCode: 403,
      code: 'FORBIDDEN',
      message: 'Administrator access is required.',
    });
  });

  it('reports lookup failures as database errors', async () => {
    const service = createAdminService({
      findByAuthUserId: async () => {
        throw new Error('connection refused');
      },
    });
    await expect(service.resolve(identity)).rejects.toMatchObject({ code: 'DATABASE_ERROR' });
  });
});
