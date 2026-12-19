import { emailSchema, urlSchema } from '@portfolio/validation';
import { z } from 'zod';

/** GET /admin/profile: the editable profile, named after its columns. */
export type AdminProfile = {
  id: string;
  fullName: string;
  headline: string;
  biography: string | null;
  email: string | null;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

const blankOr = <T extends z.ZodType>(schema: T) => z.union([z.literal(''), schema]);

/** Mirrors the API's profile rules. */
export const profileFormSchema = z.object({
  fullName: z.string().trim().min(1, 'Name is required.').max(160, 'Name must be at most 160 characters.'),
  headline: z.string().trim().min(1, 'Headline is required.').max(240, 'Headline must be at most 240 characters.'),
  biography: z.string().max(20_000, 'Biography must be at most 20000 characters.'),
  email: blankOr(emailSchema),
  location: z.string().trim().max(160, 'Location must be at most 160 characters.'),
  githubUrl: blankOr(urlSchema),
  linkedinUrl: blankOr(urlSchema),
  websiteUrl: blankOr(urlSchema),
});

export type ProfileFormValues = z.input<typeof profileFormSchema>;
export const PROFILE_FIELDS = Object.keys(profileFormSchema.shape) as (keyof ProfileFormValues)[];

export const toProfileFormValues = (p: AdminProfile): ProfileFormValues => ({
  fullName: p.fullName,
  headline: p.headline,
  biography: p.biography ?? '',
  email: p.email ?? '',
  location: p.location ?? '',
  githubUrl: p.githubUrl ?? '',
  linkedinUrl: p.linkedinUrl ?? '',
  websiteUrl: p.websiteUrl ?? '',
});

/** PATCH body: every field, with blank optional values sent as null to clear them. */
export const toProfileBody = (v: ProfileFormValues) => ({
  fullName: v.fullName.trim(),
  headline: v.headline.trim(),
  biography: v.biography.trim() || null,
  email: v.email.trim() || null,
  location: v.location.trim() || null,
  githubUrl: v.githubUrl.trim() || null,
  linkedinUrl: v.linkedinUrl.trim() || null,
  websiteUrl: v.websiteUrl.trim() || null,
});
