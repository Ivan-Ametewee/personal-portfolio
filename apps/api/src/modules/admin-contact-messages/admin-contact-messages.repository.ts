import type { ContactMessage, ContactMessageStatus, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface AdminContactMessageRepository {
  /** Newest first; fetches limit + 1 rows to detect a next page. */
  findMany(status: ContactMessageStatus | undefined, limit: number, afterId?: string): Promise<ContactMessage[]>;
  findById(id: string): Promise<ContactMessage | null>;
  updateStatus(id: string, status: ContactMessageStatus): Promise<ContactMessage>;
  delete(id: string): Promise<void>;
}

export function createAdminContactMessageRepository(
  prisma?: Pick<PrismaClient, 'contactMessage'>,
): AdminContactMessageRepository {
  const db = () => prisma ?? getPrisma();
  return {
    // Prisma's native cursor compares the cursor row's stored values in SQL, preserving
    // microsecond timestamp precision that a JS Date-based keyset would lose.
    findMany: (status, limit, afterId) =>
      db().contactMessage.findMany({
        where: status ? { status } : {},
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: limit + 1,
        ...(afterId && { cursor: { id: afterId }, skip: 1 }),
      }),
    findById: (id) => db().contactMessage.findUnique({ where: { id } }),
    updateStatus: (id, status) => db().contactMessage.update({ where: { id }, data: { status } }),
    delete: async (id) => {
      await db().contactMessage.delete({ where: { id }, select: { id: true } });
    },
  };
}
