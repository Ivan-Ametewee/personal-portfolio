/**
 * Creates or updates the portfolio media bucket. Idempotent; safe to rerun per environment.
 * Access policy: public read (objects are served by URL), no storage policies for anon or
 * authenticated roles, so only the backend's service-role key can write or delete.
 */
import { loadEnv } from '../src/config/env.js';
import { mediaBucketOptions } from '../src/integrations/supabase/storage-config.js';
import { createSupabaseServerClient } from '../src/integrations/supabase/supabase.client.js';

const env = loadEnv();
const storage = createSupabaseServerClient(env).storage;
const options = mediaBucketOptions(env.MEDIA_MAX_UPLOAD_BYTES);

const existing = await storage.getBucket(env.STORAGE_BUCKET);
const { error } = existing.data
  ? await storage.updateBucket(env.STORAGE_BUCKET, options)
  : await storage.createBucket(env.STORAGE_BUCKET, options);
if (error) {
  console.error(`Storage setup failed: ${error.message}`);
  process.exit(1);
}
console.log(`Bucket "${env.STORAGE_BUCKET}" ${existing.data ? 'updated' : 'created'}:`, options);
