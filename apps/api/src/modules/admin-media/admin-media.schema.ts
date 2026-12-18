import { uuidSchema } from '@portfolio/validation';
import { z } from 'zod';
import { optionalText } from '../../common/validation/fields.js';

/** Text fields sent alongside the multipart `file`. Blank values count as absent. */
export const uploadMediaFieldsSchema = z.strictObject({
  altText: optionalText(300),
  caption: optionalText(500),
  projectId: z
    .string()
    .trim()
    .transform((v) => (v === '' ? undefined : v))
    .pipe(uuidSchema.optional())
    .optional(),
});

export type UploadMediaFields = z.infer<typeof uploadMediaFieldsSchema>;
