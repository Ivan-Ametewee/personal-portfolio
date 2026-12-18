import { randomUUID } from 'node:crypto';
import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isRecordNotFound } from '../../common/errors/prisma-errors.js';
import { decodeCursor, toPage } from '../../common/pagination/cursor.js';
import type { Collection } from '../../common/responses/api-response.js';
import type { MediaStorage } from '../../integrations/supabase/media-storage.js';
import { type AdminMediaDto, toAdminMediaDto } from './admin-media.mapper.js';
import type { AdminMediaRepository } from './admin-media.repository.js';
import { type ListMediaQuery, mediaCursorSchema } from './admin-media.schema.js';
import { type DetectedFileType, validateMediaFile } from './file-validation.js';

export interface UploadMediaInput {
  buffer: Buffer;
  originalName: string;
  declaredMimeType?: string;
  altText?: string | null;
  caption?: string | null;
  projectId?: string | null;
  /** Supabase Auth user ID of the administrator performing the upload. */
  uploadedBy: string;
}

export interface AdminMediaService {
  readonly maxUploadBytes: number;
  upload(input: UploadMediaInput): Promise<AdminMediaDto>;
  list(query: ListMediaQuery): Promise<Required<Collection<AdminMediaDto>>>;
  delete(id: string): Promise<void>;
}

export const MEDIA_NOT_FOUND_MESSAGE = 'Media asset not found.';

/** Keeps a display-safe original filename: no directories or control characters, bounded length. */
export function sanitizeFileName(name: string): string {
  // eslint-disable-next-line no-control-regex
  const base = (name.split(/[\\/]/).pop() ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return (base || 'upload').slice(0, 255);
}

/** Server-generated object path; user-supplied names never reach storage. */
export function buildObjectPath(type: DetectedFileType, projectId: string | null, id: string = randomUUID()): string {
  const folder = projectId ? `projects/${projectId}` : type.mediaType === 'DOCUMENT' ? 'documents' : 'images';
  return `${folder}/${id}.${type.extension}`;
}

export function createAdminMediaService(
  repository: AdminMediaRepository,
  storage: MediaStorage,
  config: { maxUploadBytes: number },
): AdminMediaService {
  return {
    maxUploadBytes: config.maxUploadBytes,
    async upload(input) {
      const type = validateMediaFile({ buffer: input.buffer, declaredMimeType: input.declaredMimeType }, config.maxUploadBytes);
      if (type.mediaType === 'IMAGE' && !input.altText) {
        throw AppError.validation([{ field: 'altText', message: 'Alternative text is required for images.' }]);
      }
      const projectId = input.projectId ?? null;
      if (projectId && !(await withDatabaseErrors(() => repository.projectExists(projectId)))) {
        throw AppError.validation([{ field: 'projectId', message: 'Project does not exist.' }]);
      }

      const objectPath = buildObjectPath(type, projectId);
      await storage.upload(objectPath, input.buffer, type.mimeType);
      try {
        const record = await withDatabaseErrors(() =>
          repository.create({
            bucket: storage.bucket,
            storagePath: objectPath,
            fileName: sanitizeFileName(input.originalName),
            mimeType: type.mimeType,
            fileSize: BigInt(input.buffer.length),
            mediaType: type.mediaType,
            altText: input.altText ?? null,
            caption: input.caption ?? null,
            projectId,
            uploadedBy: input.uploadedBy,
          }),
        );
        return toAdminMediaDto(record, storage.publicUrl);
      } catch (err) {
        // Compensate so no orphaned object is left behind; the original error is what matters.
        await storage.remove(objectPath).catch(() => undefined);
        throw err;
      }
    },

    async list({ limit, cursor, projectId }) {
      const after = cursor ? decodeCursor(cursor, mediaCursorSchema).id : undefined;
      const rows = await withDatabaseErrors(() => repository.findMany({ projectId }, limit, after));
      const page = toPage(rows, limit, (m) => ({ id: m.id }));
      return { ...page, items: page.items.map((m) => toAdminMediaDto(m, storage.publicUrl)) };
    },

    async delete(id) {
      // No table references media by foreign key (media points to its project), so nothing blocks deletion.
      const record = await withDatabaseErrors(() => repository.findById(id));
      if (!record) throw AppError.notFound(MEDIA_NOT_FOUND_MESSAGE);
      // Row first, then object: a failure can leave an unreferenced object, never a row pointing at nothing.
      await withDatabaseErrors(async () => {
        try {
          await repository.delete(id);
        } catch (err) {
          if (isRecordNotFound(err)) throw AppError.notFound(MEDIA_NOT_FOUND_MESSAGE);
          throw err;
        }
      });
      try {
        await storage.remove(record.storagePath);
      } catch (err) {
        await repository.restore(record).catch(() => undefined);
        throw err;
      }
    },
  };
}
