import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import type { AdminContext } from './admin.service.js';

export interface AdminMeDto {
  id: string;
  email: string | null;
  role: AdminContext['role'];
  active: true;
}

/** Routes mounted behind `adminGuard`; `req.admin` is always set here. */
export function createAdminRouter(): Router {
  const router = Router();
  router.get('/me', (req, res) => {
    const { id, email, role } = req.admin!;
    // Only active administrators pass the guard; no tokens or auth internals are returned.
    res.json(ok<AdminMeDto>({ id, email, role, active: true }));
  });
  return router;
}
