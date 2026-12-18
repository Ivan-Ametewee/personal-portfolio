import type { MediaAsset, Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface AdminMediaRepository {
  projectExists(id: string): Promise<boolean>;
  create(data: Prisma.MediaAssetUncheckedCreateInput): Promise<MediaAsset>;
  findById(id: string): Promise<MediaAsset | null>;
  delete(id: string): Promise<void>;
  /** Re-inserts a previously deleted record unchanged (compensation after a failed storage delete). */
  restore(record: MediaAsset): Promise<void>;
  /** Newest first; fetches limit + 1 rows. The ID cursor is resolved in SQL (timestamp precision). */
  findMany(filters: { projectId?: string }, limit: number, afterId?: string): Promise<MediaAsset[]>;
}

export function createAdminMediaRepository(prisma?: Pick<PrismaClient, 'mediaAsset' | 'project'>): AdminMediaRepository {
  const db = () => prisma ?? getPrisma();
  return {
    projectExists: async (id) => (await db().project.count({ where: { id } })) > 0,
    create: (data) => db().mediaAsset.create({ data }),
    findById: (id) => db().mediaAsset.findUnique({ where: { id } }),
    delete: async (id) => {
      await db().mediaAsset.delete({ where: { id }, select: { id: true } });
    },
    restore: async (record) => {
      await db().mediaAsset.create({ data: record, select: { id: true } });
    },
    findMany: ({ projectId }, limit, afterId) =>
      db().mediaAsset.findMany({
        where: projectId ? { projectId } : {},
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: limit + 1,
        ...(afterId && { cursor: { id: afterId }, skip: 1 }),
      }),
  };
}
