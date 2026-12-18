import { AppError } from '../../src/common/errors/app-error.js';
import type { AdminService } from '../../src/modules/admin/admin.service.js';
import type { TokenVerifier } from '../../src/modules/auth/token-verifier.js';

/** Bearer tokens understood by the fake auth services. */
export const ADMIN_TOKEN = 'admin-token';
export const USER_TOKEN = 'user-token';

export const fakeAuth: TokenVerifier = {
  async verify(token) {
    if (token === ADMIN_TOKEN) return { userId: 'admin-user', email: 'admin@example.com' };
    if (token === USER_TOKEN) return { userId: 'plain-user', email: 'user@example.com' };
    throw AppError.unauthorized('Invalid or expired access token.');
  },
};

export const fakeAdmin: AdminService = {
  async resolve(identity) {
    if (identity.userId !== 'admin-user') throw AppError.forbidden('Administrator access is required.');
    return { id: 'a0000000-0000-4000-8000-000000000001', authUserId: 'admin-user', email: identity.email, role: 'ADMIN' };
  },
};

export const asAdmin = { Authorization: `Bearer ${ADMIN_TOKEN}` };
export const asUser = { Authorization: `Bearer ${USER_TOKEN}` };
