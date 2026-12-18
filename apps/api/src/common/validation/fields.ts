import { z } from 'zod';

/** Required, trimmed, non-blank text with an optional maximum length. */
export const requiredText = (max?: number) => {
  const s = z.string().trim().min(1, 'This field is required.');
  return max ? s.max(max, `Must be at most ${max} characters.`) : s;
};

/** Optional, nullable text; blank strings are stored as null. */
export const optionalText = (max = 20_000) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters.`)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

/** Ordered list of short non-blank strings (stored as a JSONB array). */
export const textList = z.array(requiredText(1000)).max(50);

export const displayOrderSchema = z.number().int().min(0);

/** PATCH bodies must change something. */
export const nonEmpty = <T extends object>(v: T) => Object.keys(v).length > 0;
export const NON_EMPTY_MESSAGE = 'Provide at least one field to update.';
