import type { PrismaClient, Profile } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface ProfileRepository {
  /** The primary (earliest-created) profile, or null when none is configured. */
  findPrimary(): Promise<Profile | null>;
}

/** `prisma` is resolved per query so building the app never requires a database. */
export function createProfileRepository(prisma?: Pick<PrismaClient, 'profile'>): ProfileRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findPrimary: () => db().profile.findFirst({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] }),
  };
}
