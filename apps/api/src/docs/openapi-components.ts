import { ErrorCode } from '../common/errors/error-codes.js';
import {
  ContactMessageStatus,
  DemoType,
  EmploymentType,
  MediaType,
  MediaVisibility,
  ProficiencyLevel,
  ProjectStatus,
  ProjectType,
  TechnologyCategory,
} from '../generated/prisma/enums.js';
import { jsonResponse, ref } from './openapi-helpers.js';

const nullable = (type: string, extra: Record<string, unknown> = {}) => ({ type: [type, 'null'], ...extra });
const str = { type: 'string' };
const uuid = { type: 'string', format: 'uuid' };
const int = { type: 'integer' };
const bool = { type: 'boolean' };
const timestamp = { type: 'string', format: 'date-time' };
const strings = { type: 'array', items: str };
const enumOf = (values: Record<string, string>) => ({ type: 'string', enum: Object.values(values) });
const obj = (properties: Record<string, unknown>, optional: string[] = []) => ({
  type: 'object',
  required: Object.keys(properties).filter((k) => !optional.includes(k)),
  properties,
});
const nullableObj = (properties: Record<string, unknown>) => ({ oneOf: [obj(properties), { type: 'null' }] });
const image = { url: { type: 'string', format: 'uri' }, altText: nullable('string') };

/** Response schemas mirroring the DTO mappers. Request schemas come from Zod (see openapi-helpers). */
export const schemas: Record<string, Record<string, unknown>> = {
  ErrorResponse: {
    type: 'object',
    required: ['success', 'error'],
    properties: {
      success: { const: false },
      error: {
        type: 'object',
        required: ['code', 'message', 'requestId'],
        properties: {
          code: { type: 'string', enum: Object.values(ErrorCode) },
          message: { type: 'string' },
          details: {
            type: 'array',
            items: { type: 'object', required: ['field', 'message'], properties: { field: { type: 'string' }, message: { type: 'string' } } },
          },
          requestId: { type: 'string' },
        },
      },
    },
    example: {
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'The request contains invalid fields.', details: [{ field: 'email', message: 'A valid email address is required.' }], requestId: '7799537e-abe6-4cb7-a1e1-aaa8e08cd681' },
    },
  },
  DateOnly: { type: 'string', format: 'date', example: '2026-01-01' },
  NullableDateOnly: nullable('string', { format: 'date' }),
  ...publicSchemas(),
};

export const enums = { ContactMessageStatus, DemoType, EmploymentType, MediaType, MediaVisibility, ProficiencyLevel, ProjectStatus, ProjectType, TechnologyCategory };

function publicSchemas(): Record<string, Record<string, unknown>> {
  return {
    Profile: obj({
      id: uuid,
      fullName: str,
      headline: str,
      biography: nullable('string'),
      location: nullable('string'),
      email: nullable('string', { format: 'email' }),
      profileImage: nullableObj(image),
      socialLinks: obj({ github: nullable('string'), linkedin: nullable('string'), website: nullable('string') }),
    }),
    ProjectSummary: obj({
      id: uuid,
      title: str,
      slug: str,
      shortDescription: str,
      category: nullableObj({ name: str, slug: str }),
      status: enumOf(ProjectStatus),
      featured: bool,
      coverImage: nullableObj(image),
      technologies: { type: 'array', items: obj({ name: str, slug: str }) },
      startDate: ref('NullableDateOnly'),
      endDate: ref('NullableDateOnly'),
    }),
    ProjectDetail: obj({
      id: uuid,
      title: str,
      slug: str,
      shortDescription: str,
      category: nullableObj({ name: str, slug: str }),
      status: enumOf(ProjectStatus),
      featured: bool,
      startDate: ref('NullableDateOnly'),
      endDate: ref('NullableDateOnly'),
      overview: str,
      problemStatement: nullable('string'),
      objectives: strings,
      solution: nullable('string'),
      contribution: nullable('string'),
      architecture: nullable('string'),
      implementationDetails: nullable('string'),
      challenges: strings,
      lessonsLearned: strings,
      projectType: enumOf(ProjectType),
      technologies: { type: 'array', items: obj({ name: str, slug: str, category: enumOf(TechnologyCategory) }) },
      features: { type: 'array', items: obj({ title: str, description: str, displayOrder: int }) },
      media: { type: 'array', items: obj({ ...image, caption: nullable('string') }) },
      demo: nullableObj({
        enabled: { const: true },
        type: { type: 'string', enum: Object.values(DemoType).filter((d) => d !== 'NONE') },
        path: nullable('string'),
      }),
      repositoryUrl: nullable('string'),
      liveUrl: nullable('string'),
      publishedAt: nullable('string', { format: 'date-time' }),
    }),
    ProjectCategory: obj({ id: uuid, name: str, slug: str, description: nullable('string') }),
    Technology: obj({ id: uuid, name: str, slug: str, category: enumOf(TechnologyCategory) }),
    Experience: obj({
      id: uuid,
      organization: str,
      position: str,
      employmentType: enumOf(EmploymentType),
      location: nullable('string'),
      description: nullable('string'),
      responsibilities: strings,
      achievements: strings,
      technologies: strings,
      startDate: ref('DateOnly'),
      endDate: ref('NullableDateOnly'),
      current: bool,
    }),
    Education: obj({
      id: uuid,
      institution: str,
      qualification: str,
      specialization: nullable('string'),
      grade: nullable('string'),
      startDate: ref('NullableDateOnly'),
      endDate: ref('NullableDateOnly'),
      description: nullable('string'),
    }),
    SkillItem: obj({
      id: uuid,
      name: str,
      description: nullable('string'),
      proficiencyLevel: { ...enumOf(ProficiencyLevel), description: 'Experience classification, not a certification or percentage.' },
    }),
    Skill: {
      allOf: [ref('SkillItem'), obj({ category: obj({ id: uuid, name: str }) })],
    },
    SkillCategory: obj({ id: uuid, name: str, description: nullable('string'), skills: { type: 'array', items: ref('SkillItem') } }),
    ContactMessageReceipt: obj({ id: uuid, status: { const: 'RECEIVED' }, message: { const: 'Your message has been received.' } }),
  };
}

export const primitives = { str, uuid, int, bool, timestamp, strings, enumOf, obj, nullableObj, nullable, image };

const error = (description: string) => jsonResponse(description, ref('ErrorResponse'));

export const errorResponses = {
  E400: error('Validation failed (`VALIDATION_ERROR`) or the cursor is invalid (`INVALID_CURSOR`).'),
  E401: error('Missing, invalid or expired bearer token (`UNAUTHORIZED`).'),
  E403: error('Authenticated, but not an active administrator (`FORBIDDEN`).'),
  E404: error('Resource not found (`NOT_FOUND`).'),
  E409: error('Unique or state conflict (`CONFLICT`).'),
  E413: error('Upload exceeds the configured limit (`FILE_TOO_LARGE`).'),
  E415: error('File content is not a supported type (`INVALID_FILE_TYPE`).'),
  E429: error('Too many requests (`RATE_LIMIT_EXCEEDED`).'),
  E500: error('Unexpected server, database or storage error (`INTERNAL_ERROR`, `DATABASE_ERROR`, `STORAGE_ERROR`).'),
  E503: error('A required dependency is unavailable.'),
};
