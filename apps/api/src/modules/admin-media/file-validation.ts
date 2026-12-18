import { AppError } from '../../common/errors/app-error.js';
import { ErrorCode } from '../../common/errors/error-codes.js';
import type { MediaType } from '../../generated/prisma/client.js';
import type { MediaMimeType } from '../../integrations/supabase/storage-config.js';

export interface DetectedFileType {
  mimeType: MediaMimeType;
  extension: string;
  mediaType: Extract<MediaType, 'IMAGE' | 'DOCUMENT'>;
}

const startsWith = (buf: Buffer, bytes: number[], offset = 0) =>
  buf.length >= offset + bytes.length && bytes.every((b, i) => buf[offset + i] === b);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

/** Identifies supported formats from their content (magic bytes), not the filename or header. */
export function detectFileType(buf: Buffer): DetectedFileType | null {
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return { mimeType: 'image/jpeg', extension: 'jpg', mediaType: 'IMAGE' };
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mimeType: 'image/png', extension: 'png', mediaType: 'IMAGE' };
  }
  if (startsWith(buf, ascii('RIFF')) && startsWith(buf, ascii('WEBP'), 8)) {
    return { mimeType: 'image/webp', extension: 'webp', mediaType: 'IMAGE' };
  }
  if (startsWith(buf, ascii('%PDF-'))) return { mimeType: 'application/pdf', extension: 'pdf', mediaType: 'DOCUMENT' };
  return null;
}

const invalidType = () =>
  new AppError(415, ErrorCode.INVALID_FILE_TYPE, 'Unsupported file type. Upload a JPEG, PNG, WebP or PDF file.');

/**
 * Validates an upload's size and real content type. A declared MIME type that disagrees with
 * the content is rejected, so a renamed or mislabelled file cannot pass as another format.
 */
export function validateMediaFile(
  file: { buffer: Buffer; declaredMimeType?: string },
  maxBytes: number,
): DetectedFileType {
  if (file.buffer.length > maxBytes) {
    throw new AppError(413, ErrorCode.FILE_TOO_LARGE, `File exceeds the maximum size of ${maxBytes} bytes.`);
  }
  if (file.buffer.length === 0) throw invalidType();
  const detected = detectFileType(file.buffer);
  if (!detected) throw invalidType();
  const declared = file.declaredMimeType?.toLowerCase();
  const declaredOk = !declared || declared === detected.mimeType || (declared === 'image/jpg' && detected.mimeType === 'image/jpeg');
  if (!declaredOk) throw invalidType();
  return detected;
}
