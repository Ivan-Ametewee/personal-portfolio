import { dateOnlySchema } from '@portfolio/validation';
import { z } from 'zod';
import { displayOrderSchema, NON_EMPTY_MESSAGE, nonEmpty, optionalText, requiredText, textList } from '../../common/validation/fields.js';
import { EmploymentType } from '../../generated/prisma/enums.js';

const experienceFields = {
  organization: requiredText(180),
  position: requiredText(180),
  employmentType: z.enum(EmploymentType),
  location: optionalText(160),
  description: optionalText(),
  responsibilities: textList,
  achievements: textList,
  technologies: textList,
  startDate: dateOnlySchema,
  endDate: dateOnlySchema.nullable(),
  current: z.boolean(),
  displayOrder: displayOrderSchema,
  published: z.boolean(),
};

/** Date rules (api-specification.md §11.2), applied to the resulting record. */
export function experienceRuleViolations(e: { startDate: string; endDate: string | null; current: boolean }) {
  if (e.current && e.endDate) return [{ field: 'endDate', message: 'A current position cannot have an end date.' }];
  if (!e.current && !e.endDate) return [{ field: 'endDate', message: 'An end date is required unless the position is current.' }];
  if (e.endDate && e.endDate < e.startDate) return [{ field: 'endDate', message: 'End date cannot be before the start date.' }];
  return [];
}

export const createExperienceSchema = z
  .strictObject(experienceFields)
  .partial()
  .required({ organization: true, position: true, employmentType: true, startDate: true })
  .superRefine((v, ctx) => {
    const issues = experienceRuleViolations({ startDate: v.startDate, endDate: v.endDate ?? null, current: v.current ?? false });
    for (const { field, message } of issues) ctx.addIssue({ code: 'custom', path: [field], message });
  });

/** Date rules for updates are checked in the service against the merged record. */
export const updateExperienceSchema = z.strictObject(experienceFields).partial().refine(nonEmpty, NON_EMPTY_MESSAGE);

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>;
export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>;
