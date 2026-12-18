import type { PrismaClient, Profile } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface ProfileRepository {
  /** The primary (earliest-created) profile, or null when none is configured. */
  findPrimary(): Promise<Profile | null>;
}

export function createProfileRepository(prisma: Pick<PrismaClient, 'profile'> = getPrisma()): ProfileRepository {
  return {
    findPrimary: () => prisma.profile.findFirst({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] }),
  };
}
