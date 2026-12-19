import { slugSchema, urlSchema } from '@portfolio/validation';
import { z } from 'zod';
import type { TechnologyCategory } from '@/features/projects/projects.types';

export const TECHNOLOGY_CATEGORIES = [
  'PROGRAMMING_LANGUAGE',
  'FRONTEND',
  'BACKEND',
  'DATABASE',
  'MOBILE',
  'NETWORKING',
  'EMBEDDED_SYSTEMS',
  'CLOUD_INFRASTRUCTURE',
  'MONITORING',
  'DEVELOPMENT_TOOLS',
  'AI_DATA',
  'PAYMENT_INTEGRATION',
  'OTHER',
] as const satisfies readonly TechnologyCategory[];

/** GET /admin/technologies item. */
export type AdminTechnology = {
  id: string;
  name: string;
  slug: string;
  category: TechnologyCategory;
  iconUrl: string | null;
  websiteUrl: string | null;
  /** Projects using it; the API refuses deletion while this is above zero. */
  projectCount: number;
  createdAt: string;
  updatedAt: string;
};

const blankOrUrl = z.union([z.literal(''), urlSchema]);

/**
 * Mirrors the API's technology rules. `taken` holds the names and slugs of other technologies
 * (lower case) so duplicates are caught before saving; the API checks again.
 */
export function technologyFormSchema(taken: { names: Set<string>; slugs: Set<string> }) {
  return z
    .object({
      name: z.string().trim().min(1, 'Name is required.').max(120, 'Name must be at most 120 characters.'),
      slug: slugSchema.max(140, 'Slug must be at most 140 characters.'),
      category: z.enum(TECHNOLOGY_CATEGORIES),
      iconUrl: blankOrUrl,
      websiteUrl: blankOrUrl,
    })
    .superRefine((v, ctx) => {
      if (taken.names.has(v.name.trim().toLowerCase()))
        ctx.addIssue({ code: 'custom', path: ['name'], message: 'A technology with this name already exists.' });
      if (taken.slugs.has(v.slug)) ctx.addIssue({ code: 'custom', path: ['slug'], message: 'A technology with this slug already exists.' });
    });
}

export type TechnologyFormValues = z.input<ReturnType<typeof technologyFormSchema>>;

export const EMPTY_TECHNOLOGY_FORM: TechnologyFormValues = { name: '', slug: '', category: 'OTHER', iconUrl: '', websiteUrl: '' };

export const toTechnologyFormValues = (t: AdminTechnology): TechnologyFormValues => ({
  name: t.name,
  slug: t.slug,
  category: t.category,
  iconUrl: t.iconUrl ?? '',
  websiteUrl: t.websiteUrl ?? '',
});

export const toTechnologyBody = (v: TechnologyFormValues) => ({
  name: v.name.trim(),
  slug: v.slug,
  category: v.category,
  iconUrl: v.iconUrl.trim() || null,
  websiteUrl: v.websiteUrl.trim() || null,
});
