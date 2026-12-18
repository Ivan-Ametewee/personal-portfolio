import { z } from 'zod';

/** Resource identifier (any RFC 9562 UUID). */
export const uuidSchema = z.uuid({ message: 'Must be a valid UUID.' });

/** Route params for `/:id` resources. */
export const idParamsSchema = z.object({ id: uuidSchema });

/** Maximum slug length (projects.slug is VARCHAR(200)). */
export const SLUG_MAX_LENGTH = 200;

/** Lowercase letters and digits in hyphen-separated groups, e.g. `autodoc-diagnostics`. */
export const slugSchema = z
  .string()
  .min(1, 'Slug is required.')
  .max(SLUG_MAX_LENGTH, `Slug must be at most ${SLUG_MAX_LENGTH} characters.`)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may contain only lowercase letters, numbers and single hyphens.');

/** Route params for `/:slug` resources. */
export const slugParamsSchema = z.object({ slug: slugSchema });
