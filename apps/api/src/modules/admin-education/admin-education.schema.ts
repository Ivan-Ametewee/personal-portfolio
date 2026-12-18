import { dateOnlySchema } from '@portfolio/validation';
import { z } from 'zod';
import { displayOrderSchema, NON_EMPTY_MESSAGE, nonEmpty, optionalText, requiredText } from '../../common/validation/fields.js';

const educationFields = {
  institution: requiredText(180),
  qualification: requiredText(180),
  specialization: optionalText(180),
  description: optionalText(),
  grade: optionalText(120),
  startDate: dateOnlySchema.nullable(),
  endDate: dateOnlySchema.nullable(),
  displayOrder: displayOrderSchema,
  published: z.boolean(),
};

export function educationRuleViolations(e: { startDate: string | null; endDate: string | null }) {
  return e.startDate && e.endDate && e.endDate < e.startDate
    ? [{ field: 'endDate', message: 'End date cannot be before the start date.' }]
    : [];
}

export const createEducationSchema = z
  .strictObject(educationFields)
  .partial()
  .required({ institution: true, qualification: true })
  .superRefine((v, ctx) => {
    for (const { field, message } of educationRuleViolations({ startDate: v.startDate ?? null, endDate: v.endDate ?? null })) {
      ctx.addIssue({ code: 'custom', path: [field], message });
    }
  });

/** Date order for updates is checked in the service against the merged record. */
export const updateEducationSchema = z.strictObject(educationFields).partial().refine(nonEmpty, NON_EMPTY_MESSAGE);

export type CreateEducationInput = z.infer<typeof createEducationSchema>;
export type UpdateEducationInput = z.infer<typeof updateEducationSchema>;
