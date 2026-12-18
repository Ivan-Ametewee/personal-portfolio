import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import type { AdminRole } from '../../generated/prisma/client.js';
import type { AuthIdentity } from '../auth/token-verifier.js';
import type { AdminRepository } from './admin.repository.js';

/** An authenticated user confirmed to be an active administrator. */
export interface AdminContext {
  id: string;
  authUserId: string;
  email: string | null;
  role: AdminRole;
}

export interface AdminService {
  /** Maps a verified identity to an active administrator, or throws 403. */
  resolve(identity: AuthIdentity): Promise<AdminContext>;
}

export function createAdminService(repository: AdminRepository): AdminService {
  return {
    async resolve(identity) {
      // Lookup is by the verified Supabase user ID only, never by email or request input.
      const admin = await withDatabaseErrors(() => repository.findByAuthUserId(identity.userId));
      // Missing and inactive administrators get the same response, revealing neither.
      if (!admin?.active) throw AppError.forbidden('Administrator access is required.');
      return { id: admin.id, authUserId: admin.authUserId, email: identity.email, role: admin.role };
    },
  };
}
