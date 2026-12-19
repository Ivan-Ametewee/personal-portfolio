import { formatFileSize } from './media.types';

/** Matches the API's accepted formats; the server also checks the file's real content. */
export const ACCEPTED_UPLOADS: Record<string, string[]> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'application/pdf': ['pdf'],
};

export const UPLOAD_ACCEPT = Object.values(ACCEPTED_UPLOADS)
  .flat()
  .map((ext) => `.${ext}`)
  .join(',');

/** The API's default MEDIA_MAX_UPLOAD_BYTES; the server enforces its configured limit. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Returns why the file cannot be uploaded, or null when it looks acceptable. */
export function uploadProblem(file: File): string | null {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  const knownType = file.type ? file.type in ACCEPTED_UPLOADS : false;
  const knownExtension = Object.values(ACCEPTED_UPLOADS).some((exts) => exts.includes(extension));
  if (!(file.type ? knownType && knownExtension : knownExtension)) return 'Choose a JPEG, PNG, WebP or PDF file.';
  if (file.size === 0) return 'The file is empty.';
  if (file.size > MAX_UPLOAD_BYTES) return `The file is ${formatFileSize(file.size)}; the limit is ${formatFileSize(MAX_UPLOAD_BYTES)}.`;
  return null;
}
