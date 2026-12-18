/**
 * Validation schemas shared by the API and the web app.
 * The API applies them at its boundary and remains authoritative;
 * the web app may reuse them for early client-side feedback.
 */
import { z } from 'zod';

/** Resource identifier (any RFC 9562 UUID). */
export const uuidSchema = z.uuid({ message: 'Must be a valid UUID.' });

/** Maximum slug length (projects.slug is VARCHAR(200)). */
export const SLUG_MAX_LENGTH = 200;

/** Lowercase letters and digits in hyphen-separated groups, e.g. `autodoc-diagnostics`. */
export const slugSchema = z
  .string()
  .min(1, 'Slug is required.')
  .max(SLUG_MAX_LENGTH, `Slug must be at most ${SLUG_MAX_LENGTH} characters.`)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may contain only lowercase letters, numbers and single hyphens.');

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

/** `?limit=&cursor=` query parameters (api-specification.md §2.5). */
export const paginationQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int('Limit must be a whole number.')
    .min(1, 'Limit must be at least 1.')
    .max(MAX_PAGE_SIZE, `Limit must be at most ${MAX_PAGE_SIZE}.`)
    .default(DEFAULT_PAGE_SIZE),
  cursor: z.string().min(1).max(512).optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

/** Email address, trimmed, at most 320 characters (database column length). */
export const emailSchema = z
  .string()
  .trim()
  .max(320, 'Email must be at most 320 characters.')
  .pipe(z.email('A valid email address is required.'));

/** Absolute http(s) URL, at most 2048 characters. */
export const urlSchema = z
  .string()
  .trim()
  .max(2048, 'URL must be at most 2048 characters.')
  .pipe(z.url({ protocol: /^https?$/, message: 'A valid http(s) URL is required.' }));

/** Calendar date in `YYYY-MM-DD` form (PostgreSQL DATE); rejects impossible dates. */
export const dateOnlySchema = z.iso.date('Date must be a valid YYYY-MM-DD date.');

/** Required text: trimmed, non-empty after trimming, bounded. */
const requiredText = (label: string, max: number) =>
  z
    .string({ message: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be at most ${max} characters.`);

export const CONTACT_MESSAGE_LIMITS = { fullName: 160, subject: 200, message: 5000 } as const;

/**
 * Public contact form submission (POST /contact-messages).
 * Strict: callers cannot set status or any other server-controlled field.
 */
export const contactMessageSchema = z.strictObject({
  fullName: requiredText('Name', CONTACT_MESSAGE_LIMITS.fullName),
  email: emailSchema,
  subject: requiredText('Subject', CONTACT_MESSAGE_LIMITS.subject),
  message: requiredText('Message', CONTACT_MESSAGE_LIMITS.message),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
