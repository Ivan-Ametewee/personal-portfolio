import { contactMessageSchema, SLUG_MAX_LENGTH } from '@portfolio/validation';
import { listProjectsQuerySchema } from '../../modules/projects/projects.schema.js';
import { listTechnologiesQuerySchema } from '../../modules/technologies/technologies.routes.js';
import type { OpenApiPaths } from '../openapi.js';
import { collectionOf, errors, jsonBody, jsonResponse, pathParam, queryParams, ref, success } from '../openapi-helpers.js';

const list = (operationId: string, summary: string, item: string, extra: Record<string, unknown> = {}) => ({
  get: {
    tags: ['Public'],
    summary,
    operationId,
    ...extra,
    responses: { '200': jsonResponse(summary, collectionOf(ref(item))), ...errors(500) },
  },
});

export const publicPaths: OpenApiPaths = {
  '/api/v1/profile': {
    get: {
      tags: ['Public'],
      summary: 'Public profile',
      operationId: 'getProfile',
      responses: { '200': jsonResponse('The portfolio owner profile.', success(ref('Profile'))), ...errors(404, 500) },
    },
  },
  '/api/v1/projects': {
    get: {
      tags: ['Public'],
      summary: 'Published projects',
      description: 'Published, non-archived projects ordered by display order. Cursor-paginated.',
      operationId: 'listProjects',
      parameters: queryParams(listProjectsQuerySchema),
      responses: {
        '200': jsonResponse('A page of project summaries.', collectionOf(ref('ProjectSummary'), true)),
        ...errors(400, 500),
      },
    },
  },
  '/api/v1/projects/featured': {
    get: {
      tags: ['Public'],
      summary: 'Featured projects',
      operationId: 'listFeaturedProjects',
      responses: { '200': jsonResponse('Featured published projects.', collectionOf(ref('ProjectSummary'))), ...errors(500) },
    },
  },
  '/api/v1/projects/{slug}': {
    get: {
      tags: ['Public'],
      summary: 'Project case study',
      description: 'Unpublished and archived projects return 404.',
      operationId: 'getProjectBySlug',
      parameters: [pathParam('slug', { type: 'string', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', maxLength: SLUG_MAX_LENGTH })],
      responses: { '200': jsonResponse('Project detail.', success(ref('ProjectDetail'))), ...errors(400, 404, 500) },
    },
  },
  '/api/v1/project-categories': list('listProjectCategories', 'Categories used by published projects', 'ProjectCategory'),
  '/api/v1/technologies': list('listTechnologies', 'Technologies used by published projects', 'Technology', {
    parameters: queryParams(listTechnologiesQuerySchema),
  }),
  '/api/v1/experience': list('listExperience', 'Published experience, most recent first', 'Experience'),
  '/api/v1/education': list('listEducation', 'Published education records', 'Education'),
  '/api/v1/skills': list('listSkills', 'Published skills', 'Skill'),
  '/api/v1/skill-categories': list('listSkillCategories', 'Skill categories with their published skills', 'SkillCategory'),
  '/api/v1/contact-messages': {
    post: {
      tags: ['Contact'],
      summary: 'Submit a contact message',
      description: 'Rate-limited per client IP. Returns a receipt only; stored content is never echoed.',
      operationId: 'submitContactMessage',
      requestBody: {
        ...jsonBody(contactMessageSchema),
        content: {
          'application/json': {
            ...jsonBody(contactMessageSchema).content['application/json'],
            example: { fullName: 'Jane Doe', email: 'jane@example.com', subject: 'Project enquiry', message: 'Hello, I would like to discuss a project.' },
          },
        },
      },
      responses: {
        '201': jsonResponse('Message received.', success(ref('ContactMessageReceipt'))),
        ...errors(400, 429, 500),
      },
    },
  },
};
