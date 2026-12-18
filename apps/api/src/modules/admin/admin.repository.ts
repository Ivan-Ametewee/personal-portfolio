import type { AdminProfile, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface AdminRepository {
  findByAuthUserId(authUserId: string): Promise<AdminProfile | null>;
}

export function createAdminRepository(prisma?: Pick<PrismaClient, 'adminProfile'>): AdminRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findByAuthUserId: (authUserId) => db().adminProfile.findUnique({ where: { authUserId } }),
  };
}
