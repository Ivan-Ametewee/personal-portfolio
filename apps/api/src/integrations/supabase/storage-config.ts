/** MIME types accepted for portfolio media (api-specification.md §15.1). PDF is for approved documents only. */
export const MEDIA_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] as const;
export type MediaMimeType = (typeof MEDIA_MIME_TYPES)[number];

/** Bucket settings enforced by Supabase in addition to backend validation. */
export function mediaBucketOptions(maxUploadBytes: number) {
  return { public: true, fileSizeLimit: maxUploadBytes, allowedMimeTypes: [...MEDIA_MIME_TYPES] };
}
