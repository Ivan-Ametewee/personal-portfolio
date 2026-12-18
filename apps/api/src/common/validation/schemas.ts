import { slugSchema, uuidSchema } from '@portfolio/validation';
import { z } from 'zod';

// Primitive schemas live in the shared package so the web app can reuse them.
export { SLUG_MAX_LENGTH, slugSchema, uuidSchema } from '@portfolio/validation';

/** Route params for `/:id` resources. */
export const idParamsSchema = z.object({ id: uuidSchema });

/** Route params for `/:slug` resources. */
export const slugParamsSchema = z.object({ slug: slugSchema });
