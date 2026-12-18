import { slugSchema, urlSchema } from '@portfolio/validation';
import { z } from 'zod';
import { NON_EMPTY_MESSAGE, nonEmpty, requiredText } from '../../common/validation/fields.js';
import { TechnologyCategory } from '../../generated/prisma/enums.js';

const technologyFields = {
  name: requiredText(120),
  slug: slugSchema.max(140, 'Must be at most 140 characters.'),
  category: z.enum(TechnologyCategory),
  iconUrl: urlSchema.nullable(),
  websiteUrl: urlSchema.nullable(),
};

export const createTechnologySchema = z
  .strictObject(technologyFields)
  .partial()
  .required({ name: true, slug: true, category: true });
export const updateTechnologySchema = z.strictObject(technologyFields).partial().refine(nonEmpty, NON_EMPTY_MESSAGE);

export type CreateTechnologyInput = z.infer<typeof createTechnologySchema>;
export type UpdateTechnologyInput = z.infer<typeof updateTechnologySchema>;
