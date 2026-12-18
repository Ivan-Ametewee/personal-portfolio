import { type ContactMessageInput, contactMessageSchema } from '@portfolio/validation';
import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import type { ContactMessageService } from './contact-messages.service.js';

export function createContactMessagesRouter(service: ContactMessageService): Router {
  const router = Router();
  router.post('/', validateRequest({ body: contactMessageSchema }), async (req, res) => {
    res.status(201).json(ok(await service.submit(req.validated.body as ContactMessageInput)));
  });
  return router;
}
