import { dateOnlySchema, slugSchema, urlSchema, uuidSchema } from '@portfolio/validation';
import { z } from 'zod';
import { DemoType, ProjectStatus, ProjectType } from '../../generated/prisma/enums.js';
import { listProjectsQuerySchema } from '../projects/projects.schema.js';

const requiredText = (max?: number) => {
  const s = z.string().trim().min(1, 'This field is required.');
  return max ? s.max(max, `Must be at most ${max} characters.`) : s;
};

/** Optional, nullable long text; blank strings are stored as null. */
const optionalText = (max = 20_000) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters.`)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

const textList = z.array(requiredText(1000)).max(50);

const featureSchema = z.strictObject({
  title: requiredText(180),
  description: requiredText(5000),
  displayOrder: z.number().int().min(0).optional(),
});

/** Every writable project field. Server-controlled fields (id, publishedAt, timestamps) are absent. */
const projectFields = {
  title: requiredText(180),
  slug: slugSchema,
  shortDescription: requiredText(400),
  overview: requiredText(),
  problemStatement: optionalText(),
  objectives: textList,
  solution: optionalText(),
  contribution: optionalText(),
  architecture: optionalText(),
  implementationDetails: optionalText(),
  challenges: textList,
  lessonsLearned: textList,
  categoryId: uuidSchema.nullable(),
  status: z.enum(ProjectStatus),
  projectType: z.enum(ProjectType),
  demoType: z.enum(DemoType),
  demoPath: optionalText(300),
  repositoryUrl: urlSchema.nullable(),
  liveUrl: urlSchema.nullable(),
  featured: z.boolean(),
  published: z.boolean(),
  displayOrder: z.number().int().min(0),
  startDate: dateOnlySchema.nullable(),
  endDate: dateOnlySchema.nullable(),
  technologyIds: z
    .array(uuidSchema)
    .max(50)
    .refine((ids) => new Set(ids).size === ids.length, 'Technology IDs must be unique.'),
  features: z.array(featureSchema).max(50),
};

/** Cross-field rules shared by create and (merged) update values. */
export function projectRuleViolations(p: {
  startDate?: string | null;
  endDate?: string | null;
  demoType?: DemoType;
  demoPath?: string | null;
}): { field: string; message: string }[] {
  const issues = [];
  if (p.startDate && p.endDate && p.endDate < p.startDate) {
    issues.push({ field: 'endDate', message: 'End date cannot be before the start date.' });
  }
  if (p.demoType === 'INTERACTIVE' && !p.demoPath) {
    issues.push({ field: 'demoPath', message: 'Interactive demos require a demo path.' });
  }
  return issues;
}

const withRules = <T extends z.ZodType<Parameters<typeof projectRuleViolations>[0]>>(schema: T) =>
  schema.superRefine((value, ctx) => {
    for (const { field, message } of projectRuleViolations(value)) ctx.addIssue({ code: 'custom', path: [field], message });
  });

export const createProjectSchema = withRules(
  z
    .strictObject(projectFields)
    .partial()
    .required({ title: true, slug: true, shortDescription: true, overview: true }),
);

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

/**
 * PATCH body: any subset of writable fields. Publication state is changed only through
 * the publish/unpublish endpoints, so `published` is rejected here.
 */
export const updateProjectSchema = withRules(
  z
    .strictObject(projectFields)
    .omit({ published: true })
    .partial()
    .refine((v) => Object.keys(v).length > 0, 'Provide at least one field to update.'),
);

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

/** GET /admin/projects query: the public filters plus publication state; includes archived projects. */
export const listAdminProjectsQuerySchema = listProjectsQuerySchema
  .extend({
    published: z
      .enum(['true', 'false'], { message: 'published must be true or false.' })
      .transform((v) => v === 'true')
      .optional(),
  })
  .strict();

export type ListAdminProjectsQuery = z.infer<typeof listAdminProjectsQuerySchema>;
