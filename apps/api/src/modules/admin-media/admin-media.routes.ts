import { Router } from 'express';
import { AppError } from '../../common/errors/app-error.js';
import { singleFileUpload } from '../../common/middleware/single-file-upload.js';
import { ok } from '../../common/responses/api-response.js';
import { idParamsSchema } from '../../common/validation/schemas.js';
import { validateRequest } from '../../common/validation/validate-request.js';
import {
  type ListMediaQuery,
  listMediaQuerySchema,
  type UploadMediaFields,
  uploadMediaFieldsSchema,
} from './admin-media.schema.js';
import type { AdminMediaService } from './admin-media.service.js';

/** Mounted under /admin, behind the administrator guard. */
export function createAdminMediaRouter(service: AdminMediaService): Router {
  const router = Router();
  router.get('/', validateRequest({ query: listMediaQuerySchema }), async (req, res) => {
    res.json(ok(await service.list(req.validated.query as ListMediaQuery)));
  });
  router.post(
    '/',
    singleFileUpload('file', service.maxUploadBytes),
    validateRequest({ body: uploadMediaFieldsSchema }),
    async (req, res) => {
      if (!req.file) throw AppError.validation([{ field: 'file', message: 'A file is required.' }]);
      const fields = req.validated.body as UploadMediaFields;
      const media = await service.upload({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        declaredMimeType: req.file.mimetype,
        altText: fields.altText,
        caption: fields.caption,
        projectId: fields.projectId,
        uploadedBy: req.admin!.authUserId,
      });
      res.status(201).json(ok(media));
    },
  );
  router.delete('/:id', validateRequest({ params: idParamsSchema }), async (req, res) => {
    const { id } = req.validated.params as { id: string };
    await service.delete(id);
    res.status(204).end();
  });
  return router;
}
