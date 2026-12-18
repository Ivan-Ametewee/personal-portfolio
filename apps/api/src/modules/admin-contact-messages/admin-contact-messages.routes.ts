import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { idParamsSchema } from '../../common/validation/schemas.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import {
  type ListContactMessagesQuery,
  listContactMessagesQuerySchema,
  type UpdateContactMessageInput,
  updateContactMessageSchema,
} from './admin-contact-messages.schema.js';
import type { AdminContactMessageService } from './admin-contact-messages.service.js';

/** Mounted under /admin, behind the administrator guard. */
export function createAdminContactMessagesRouter(service: AdminContactMessageService): Router {
  const router = Router();
  router.get('/', validateRequest({ query: listContactMessagesQuerySchema }), async (req, res) => {
    res.json(ok(await service.list(req.validated.query as ListContactMessagesQuery)));
  });
  router.get('/:id', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.getById(id)));
  });
  router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateContactMessageSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    res.json(ok(await service.updateStatus(id, (req.validated.body as UpdateContactMessageInput).status)));
  });
  router.delete('/:id', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    await service.delete(id);
    res.status(204).end();
  });
  return router;
}
