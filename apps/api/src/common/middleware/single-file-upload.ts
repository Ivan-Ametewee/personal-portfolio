import type { RequestHandler } from 'express';
import multer from 'multer';
import { AppError } from '../errors/app-error.js';
import { ErrorCode } from '../errors/error-codes.js';

/**
 * Parses a multipart body with exactly one file in `field`, held in memory (never written to disk).
 * Multer limit violations become standard API errors.
 */
export function singleFileUpload(field: string, maxBytes: number): RequestHandler {
  const parse = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1, fields: 10, fieldSize: 10 * 1024, parts: 12 },
  }).single(field);

  return (req, res, next) => {
    parse(req, res, (err: unknown) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError(413, ErrorCode.FILE_TOO_LARGE, `File exceeds the maximum size of ${maxBytes} bytes.`));
        }
        return next(AppError.validation([{ field: err.field ?? field, message: 'Invalid multipart upload.' }]));
      }
      next(err);
    });
  };
}
