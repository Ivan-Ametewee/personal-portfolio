import { describe, expect, it, vi } from 'vitest';
import { createProfileRepository } from '../../src/modules/profile/profile.repository.js';

function fakePrisma(result: unknown) {
  const findFirst = vi.fn().mockResolvedValue(result);
  return { prisma: { profile: { findFirst } } as never, findFirst };
}

describe('profile repository', () => {
  it('queries the earliest profile with a deterministic order', async () => {
    const { prisma, findFirst } = fakePrisma({ id: 'p1' });
    await expect(createProfileRepository(prisma).findPrimary()).resolves.toEqual({ id: 'p1' });
    expect(findFirst).toHaveBeenCalledWith({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] });
  });

  it('returns null when no profile exists', async () => {
    const { prisma } = fakePrisma(null);
    await expect(createProfileRepository(prisma).findPrimary()).resolves.toBeNull();
  });
});
