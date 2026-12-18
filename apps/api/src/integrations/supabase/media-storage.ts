import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../../common/errors/app-error.js';
import { ErrorCode } from '../../common/errors/error-codes.js';
import { createPublicUrlResolver } from './public-url.js';

/** Centralized Supabase Storage operations for the media bucket. */
export interface MediaStorage {
  readonly bucket: string;
  /** Stores a new object; fails rather than overwriting an existing path. */
  upload(path: string, body: Buffer, contentType: string): Promise<void>;
  /** Removes an object; removing a missing object is not an error. */
  remove(path: string): Promise<void>;
  /** Public URL (the media bucket is public-read). */
  publicUrl(path: string): string;
}

export function storageError(cause: unknown): AppError {
  // Storage messages can include bucket internals; clients get a generic message only.
  return new AppError(500, ErrorCode.STORAGE_ERROR, 'A storage error occurred.', undefined, { cause });
}

export function createMediaStorage(
  getClient: () => Pick<SupabaseClient, 'storage'>,
  config: { bucket: string; supabaseUrl: string },
): MediaStorage {
  const toUrl = createPublicUrlResolver(config.supabaseUrl);
  const bucket = () => getClient().storage.from(config.bucket);

  async function run(op: () => Promise<{ error: unknown }>) {
    let result: { error: unknown };
    try {
      result = await op();
    } catch (err) {
      throw storageError(err);
    }
    if (result.error) throw storageError(result.error);
  }

  return {
    bucket: config.bucket,
    upload: (path, body, contentType) => run(() => bucket().upload(path, body, { contentType, upsert: false })),
    remove: (path) => run(() => bucket().remove([path])),
    publicUrl: (path) => toUrl({ bucket: config.bucket, storagePath: path }),
  };
}
