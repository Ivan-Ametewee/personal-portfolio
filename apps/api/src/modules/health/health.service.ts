import { AppError } from '../../common/errors/app-error.js';
import { ErrorCode } from '../../common/errors/error-codes.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export const READINESS_TIMEOUT_MS = 3000;

export interface HealthService {
  /** Resolves when required dependencies respond; otherwise throws a 503 AppError. */
  checkReadiness(): Promise<{ status: 'ready'; dependencies: { database: 'up' } }>;
}

/** `pingDatabase` defaults to a trivial query through the shared Prisma client. */
export function createHealthService(
  pingDatabase: () => Promise<unknown> = () => getPrisma().$queryRaw`SELECT 1`,
  timeoutMs = READINESS_TIMEOUT_MS,
): HealthService {
  return {
    async checkReadiness() {
      let timer: NodeJS.Timeout | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Database readiness check timed out')), timeoutMs);
      });
      try {
        await Promise.race([pingDatabase(), timeout]);
      } catch (cause) {
        // Generic message only; the cause (which may name hosts) is logged server-side.
        throw new AppError(503, ErrorCode.DATABASE_ERROR, 'A required dependency is unavailable.', undefined, { cause });
      } finally {
        clearTimeout(timer);
      }
      return { status: 'ready', dependencies: { database: 'up' } };
    },
  };
}
