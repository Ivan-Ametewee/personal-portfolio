import type { MediaAsset, Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface AdminMediaRepository {
  projectExists(id: string): Promise<boolean>;
  create(data: Prisma.MediaAssetUncheckedCreateInput): Promise<MediaAsset>;
}

export function createAdminMediaRepository(prisma?: Pick<PrismaClient, 'mediaAsset' | 'project'>): AdminMediaRepository {
  const db = () => prisma ?? getPrisma();
  return {
    projectExists: async (id) => (await db().project.count({ where: { id } })) > 0,
    create: (data) => db().mediaAsset.create({ data }),
  };
}
