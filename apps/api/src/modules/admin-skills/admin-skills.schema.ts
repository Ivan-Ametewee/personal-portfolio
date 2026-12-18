import { uuidSchema } from '@portfolio/validation';
import { z } from 'zod';
import { displayOrderSchema, NON_EMPTY_MESSAGE, nonEmpty, optionalText, requiredText } from '../../common/validation/fields.js';
import { ProficiencyLevel } from '../../generated/prisma/enums.js';

const skillFields = {
  categoryId: uuidSchema,
  name: requiredText(120),
  description: optionalText(),
  proficiencyLevel: z.enum(ProficiencyLevel),
  displayOrder: displayOrderSchema,
  published: z.boolean(),
};

export const createSkillSchema = z.strictObject(skillFields).partial().required({ categoryId: true, name: true });
export const updateSkillSchema = z.strictObject(skillFields).partial().refine(nonEmpty, NON_EMPTY_MESSAGE);

export type CreateSkillInput = z.infer<typeof createSkillSchema>;
export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
