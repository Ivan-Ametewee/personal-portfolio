import { dateOnlySchema } from '@portfolio/validation';
import { z } from 'zod';
import type { EmploymentType, Experience } from '@/features/experience/experience.types';
import { linesToList, listToLines } from '@/lib/forms/lines';

export const EMPLOYMENT_TYPES = ['EMPLOYMENT', 'INTERNSHIP', 'NATIONAL_SERVICE', 'CONTRACT', 'OTHER'] as const satisfies readonly EmploymentType[];

/** GET /admin/experience item: the public record plus admin-only fields. */
export type AdminExperience = Experience & { displayOrder: number; published: boolean; createdAt: string; updatedAt: string };

const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required.`).max(max, `${label} must be at most ${max} characters.`);
const lines = (label: string) =>
  z
    .string()
    .refine((text) => linesToList(text).length <= 50, `${label}: at most 50 entries.`)
    .refine((text) => linesToList(text).every((line) => line.length <= 1000), `${label}: each entry must be at most 1000 characters.`);

/** Mirrors the API's experience rules; list fields are textareas with one entry per line. */
export const experienceFormSchema = z
  .object({
    organization: required('Organization', 180),
    position: required('Position', 180),
    employmentType: z.enum(EMPLOYMENT_TYPES),
    location: z.string().trim().max(160, 'Location must be at most 160 characters.'),
    description: z.string().trim().max(20_000, 'Description must be at most 20000 characters.'),
    responsibilities: lines('Responsibilities'),
    achievements: lines('Achievements'),
    technologies: lines('Technologies'),
    startDate: dateOnlySchema,
    endDate: z.union([z.literal(''), dateOnlySchema]),
    current: z.boolean(),
    published: z.boolean(),
    displayOrder: z.string().regex(/^\d+$/, 'Display order must be a whole number of 0 or more.'),
  })
  .superRefine((v, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: 'custom', path: ['endDate'], message });
    if (v.current && v.endDate) issue('A current position cannot have an end date.');
    else if (!v.current && !v.endDate) issue('An end date is required unless the position is current.');
    else if (v.endDate && v.startDate && v.endDate < v.startDate) issue('End date cannot be before the start date.');
  });

export type ExperienceFormValues = z.input<typeof experienceFormSchema>;

export const EMPTY_EXPERIENCE_FORM: ExperienceFormValues = {
  organization: '',
  position: '',
  employmentType: 'EMPLOYMENT',
  location: '',
  description: '',
  responsibilities: '',
  achievements: '',
  technologies: '',
  startDate: '',
  endDate: '',
  current: false,
  published: true,
  displayOrder: '0',
};

export function toExperienceFormValues(record: AdminExperience): ExperienceFormValues {
  return {
    organization: record.organization,
    position: record.position,
    employmentType: record.employmentType,
    location: record.location ?? '',
    description: record.description ?? '',
    responsibilities: listToLines(record.responsibilities),
    achievements: listToLines(record.achievements),
    technologies: listToLines(record.technologies),
    startDate: record.startDate,
    endDate: record.endDate ?? '',
    current: record.current,
    published: record.published,
    displayOrder: String(record.displayOrder),
  };
}

/** Request body for POST and PATCH /admin/experience. */
export function toExperienceBody(v: ExperienceFormValues) {
  return {
    organization: v.organization.trim(),
    position: v.position.trim(),
    employmentType: v.employmentType,
    location: v.location.trim() || null,
    description: v.description.trim() || null,
    responsibilities: linesToList(v.responsibilities),
    achievements: linesToList(v.achievements),
    technologies: linesToList(v.technologies),
    startDate: v.startDate,
    endDate: v.current ? null : v.endDate || null,
    current: v.current,
    published: v.published,
    displayOrder: Number(v.displayOrder),
  };
}
