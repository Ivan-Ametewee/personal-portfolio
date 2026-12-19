import type { Prisma, PrismaClient, Profile } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface AdminProfileRepository {
  /** The primary (earliest-created) profile, the one the public site shows. */
  findPrimary(): Promise<Profile | null>;
  update(id: string, data: Prisma.ProfileUpdateInput): Promise<Profile>;
}

export function createAdminProfileRepository(prisma?: Pick<PrismaClient, 'profile'>): AdminProfileRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findPrimary: () => db().profile.findFirst({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] }),
    update: (id, data) => db().profile.update({ where: { id }, data }),
  };
}
