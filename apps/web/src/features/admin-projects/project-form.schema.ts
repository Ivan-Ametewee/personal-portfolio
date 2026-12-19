import { dateOnlySchema, slugSchema, urlSchema } from '@portfolio/validation';
import { z } from 'zod';
import type { ProjectStatus, ProjectType } from '@/features/projects/projects.types';
import type { AdminProject } from './admin-projects.types';

export const PROJECT_STATUSES = [
  'CONCEPT',
  'IN_PROGRESS',
  'PROTOTYPE',
  'COMPLETED',
  'MAINTENANCE',
  'ARCHIVED',
] as const satisfies readonly ProjectStatus[];
export const PROJECT_TYPES = ['PERSONAL', 'ACADEMIC', 'PROFESSIONAL', 'CLIENT', 'EXPERIMENTAL'] as const satisfies readonly ProjectType[];

const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required.`).max(max, `${label} must be at most ${max} characters.`);
const optional = (label: string, max = 20_000) => z.string().trim().max(max, `${label} must be at most ${max} characters.`);
const blankOr = <T extends z.ZodType>(schema: T) => z.union([z.literal(''), schema]);

/**
 * Form values mirror the inputs (empty string = not set). Limits match the API's project schema,
 * which stays authoritative and validates again.
 */
export const projectFormSchema = z
  .object({
    title: required('Title', 180),
    slug: slugSchema,
    shortDescription: required('Short description', 400),
    overview: required('Overview', 20_000),
    problemStatement: optional('Problem statement'),
    solution: optional('Solution'),
    contribution: optional('Contribution'),
    categoryId: z.string(),
    status: z.enum(PROJECT_STATUSES),
    projectType: z.enum(PROJECT_TYPES),
    featured: z.boolean(),
    published: z.boolean(),
    startDate: blankOr(dateOnlySchema),
    endDate: blankOr(dateOnlySchema),
    repositoryUrl: blankOr(urlSchema),
    liveUrl: blankOr(urlSchema),
    technologyIds: z.array(z.string()).max(50, 'Choose at most 50 technologies.'),
  })
  .superRefine((values, ctx) => {
    if (values.startDate && values.endDate && values.endDate < values.startDate) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date cannot be before the start date.' });
    }
  });

export type ProjectFormValues = z.input<typeof projectFormSchema>;
export type ProjectFormFields = keyof ProjectFormValues;

export const EMPTY_PROJECT_FORM: ProjectFormValues = {
  title: '',
  slug: '',
  shortDescription: '',
  overview: '',
  problemStatement: '',
  solution: '',
  contribution: '',
  categoryId: '',
  status: 'IN_PROGRESS',
  projectType: 'PERSONAL',
  featured: false,
  published: false,
  startDate: '',
  endDate: '',
  repositoryUrl: '',
  liveUrl: '',
  technologyIds: [],
};

export function toProjectFormValues(project: AdminProject): ProjectFormValues {
  return {
    title: project.title,
    slug: project.slug,
    shortDescription: project.shortDescription,
    overview: project.overview,
    problemStatement: project.problemStatement ?? '',
    solution: project.solution ?? '',
    contribution: project.contribution ?? '',
    categoryId: project.category?.id ?? '',
    status: project.status,
    projectType: project.projectType,
    featured: project.featured,
    published: project.published,
    startDate: project.startDate ?? '',
    endDate: project.endDate ?? '',
    repositoryUrl: project.repositoryUrl ?? '',
    liveUrl: project.liveUrl ?? '',
    technologyIds: project.technologies.map((tech) => tech.id),
  };
}

const orNull = (value: string) => (value.trim() === '' ? null : value.trim());

/** Request body for POST /admin/projects (validated values in, API field names and nulls out). */
export function toCreateProjectBody(values: ProjectFormValues) {
  return {
    title: values.title.trim(),
    slug: values.slug,
    shortDescription: values.shortDescription.trim(),
    overview: values.overview.trim(),
    problemStatement: orNull(values.problemStatement),
    solution: orNull(values.solution),
    contribution: orNull(values.contribution),
    categoryId: orNull(values.categoryId),
    status: values.status,
    projectType: values.projectType,
    featured: values.featured,
    published: values.published,
    startDate: orNull(values.startDate),
    endDate: orNull(values.endDate),
    repositoryUrl: orNull(values.repositoryUrl),
    liveUrl: orNull(values.liveUrl),
    technologyIds: values.technologyIds,
  };
}

/** PATCH body: only fields that changed; publication state has its own endpoints. */
export function toUpdateProjectBody(values: ProjectFormValues, initial: ProjectFormValues) {
  const next = toCreateProjectBody(values);
  const before = toCreateProjectBody(initial);
  const { published: _published, ...fields } = next;
  return Object.fromEntries(
    Object.entries(fields).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(before[key as keyof typeof before])),
  ) as Partial<Omit<typeof next, 'published'>>;
}
