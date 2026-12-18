import type { RequestHandler } from 'express';
import type { AdminContext, AdminService } from '../../modules/admin/admin.service.js';
import type { TokenVerifier } from '../../modules/auth/token-verifier.js';
import { AppError } from '../errors/app-error.js';
import { authenticate } from './authenticate.js';

declare global {
  namespace Express {
    interface Request {
      /** Set by `requireAdmin` once the caller is confirmed as an active administrator. */
      admin?: AdminContext;
    }
  }
}

/** Requires `authenticate` to have run; attaches the active administrator to `req.admin`. */
export function requireAdmin(adminService: AdminService): RequestHandler {
  return async (req, _res, next) => {
    if (!req.auth) return next(AppError.unauthorized());
    try {
      req.admin = await adminService.resolve(req.auth);
      next();
    } catch (err) {
      next(err);
    }
  };
}

/** Full guard for administrative routes: verified token (401) and active administrator (403). */
export function adminGuard(verifier: TokenVerifier, adminService: AdminService): RequestHandler[] {
  return [authenticate(verifier), requireAdmin(adminService)];
}
