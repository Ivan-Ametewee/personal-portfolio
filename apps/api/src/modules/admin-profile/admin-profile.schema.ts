import { emailSchema, urlSchema } from '@portfolio/validation';
import { z } from 'zod';
import { NON_EMPTY_MESSAGE, nonEmpty, optionalText, requiredText } from '../../common/validation/fields.js';

/** Editable profile fields; only supplied fields change. Null clears an optional field. */
export const updateProfileSchema = z
  .strictObject({
    fullName: requiredText(160),
    headline: requiredText(240),
    biography: optionalText(),
    email: emailSchema.nullable(),
    location: optionalText(160),
    githubUrl: urlSchema.nullable(),
    linkedinUrl: urlSchema.nullable(),
    websiteUrl: urlSchema.nullable(),
  })
  .partial()
  .refine(nonEmpty, NON_EMPTY_MESSAGE);

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
