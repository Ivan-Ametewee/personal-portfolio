import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.js';

// Cached on globalThis so hot reloads and repeated imports reuse one connection pool.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Returns the shared Prisma Client, created lazily on first use so that
 * importing this module never opens a database connection.
 * Only repositories should call this — never controllers.
 */
export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not set');
    globalForPrisma.prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  }
  return globalForPrisma.prisma;
}
