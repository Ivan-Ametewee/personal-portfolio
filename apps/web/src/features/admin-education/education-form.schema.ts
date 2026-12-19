import { dateOnlySchema } from '@portfolio/validation';
import { z } from 'zod';
import type { Education } from '@/features/education/education.types';

/** GET /admin/education item: the public record plus admin-only fields. */
export type AdminEducation = Education & { displayOrder: number; published: boolean; createdAt: string; updatedAt: string };

const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required.`).max(max, `${label} must be at most ${max} characters.`);
const optional = (label: string, max: number) => z.string().trim().max(max, `${label} must be at most ${max} characters.`);
const optionalDate = z.union([z.literal(''), dateOnlySchema]);

/** Mirrors the API's education rules. */
export const educationFormSchema = z
  .object({
    institution: required('Institution', 180),
    qualification: required('Qualification', 180),
    specialization: optional('Specialization', 180),
    grade: optional('Grade', 120),
    description: optional('Description', 20_000),
    startDate: optionalDate,
    endDate: optionalDate,
    published: z.boolean(),
    displayOrder: z.string().regex(/^\d+$/, 'Display order must be a whole number of 0 or more.'),
  })
  .superRefine((v, ctx) => {
    if (v.startDate && v.endDate && v.endDate < v.startDate) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date cannot be before the start date.' });
    }
  });

export type EducationFormValues = z.input<typeof educationFormSchema>;

export const EMPTY_EDUCATION_FORM: EducationFormValues = {
  institution: '',
  qualification: '',
  specialization: '',
  grade: '',
  description: '',
  startDate: '',
  endDate: '',
  published: true,
  displayOrder: '0',
};

export function toEducationFormValues(record: AdminEducation): EducationFormValues {
  return {
    institution: record.institution,
    qualification: record.qualification,
    specialization: record.specialization ?? '',
    grade: record.grade ?? '',
    description: record.description ?? '',
    startDate: record.startDate ?? '',
    endDate: record.endDate ?? '',
    published: record.published,
    displayOrder: String(record.displayOrder),
  };
}

/** Request body for POST and PATCH /admin/education. */
export function toEducationBody(v: EducationFormValues) {
  return {
    institution: v.institution.trim(),
    qualification: v.qualification.trim(),
    specialization: v.specialization.trim() || null,
    grade: v.grade.trim() || null,
    description: v.description.trim() || null,
    startDate: v.startDate || null,
    endDate: v.endDate || null,
    published: v.published,
    displayOrder: Number(v.displayOrder),
  };
}
