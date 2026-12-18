import type { MediaUrlResolver } from '../../modules/projects/projects.mapper.js';

/**
 * Builds Supabase Storage public-object URLs from stored bucket + path.
 * Only valid for public buckets; private media needs signed URLs (Phase 7).
 */
export function createPublicUrlResolver(supabaseUrl: string): MediaUrlResolver {
  const base = supabaseUrl.replace(/\/+$/, '');
  return ({ bucket, storagePath }) =>
    `${base}/storage/v1/object/public/${encodeURIComponent(bucket)}/${storagePath.split('/').map(encodeURIComponent).join('/')}`;
}
