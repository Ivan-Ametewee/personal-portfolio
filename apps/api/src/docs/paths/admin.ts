import type { z } from 'zod';
import { contactMessageAdminPaths } from './admin-contact-messages.js';
import { createEducationSchema, updateEducationSchema } from '../../modules/admin-education/admin-education.schema.js';
import { createExperienceSchema, updateExperienceSchema } from '../../modules/admin-experience/admin-experience.schema.js';
import { listMediaQuerySchema, uploadMediaFieldsSchema } from '../../modules/admin-media/admin-media.schema.js';
import { updateProfileSchema } from '../../modules/admin-profile/admin-profile.schema.js';
import { createProjectSchema, listAdminProjectsQuerySchema, updateProjectSchema } from '../../modules/admin-projects/admin-projects.schema.js';
import { createSkillSchema, updateSkillSchema } from '../../modules/admin-skills/admin-skills.schema.js';
import { createTechnologySchema, updateTechnologySchema } from '../../modules/admin-technologies/admin-technologies.schema.js';
import type { OpenApiPaths } from '../openapi.js';
import { collectionOf, errors, fromZod, jsonBody, jsonResponse, pathParam, queryParams, ref, success } from '../openapi-helpers.js';

const secured = { security: [{ bearerAuth: [] }] };
const idParam = [pathParam('id', { type: 'string', format: 'uuid' })];
const noContent = { '204': { description: 'Deleted.' } };

type Op = Record<string, unknown>;
const op = (tag: string, operationId: string, summary: string, rest: Op): Op => ({ tags: [tag], operationId, summary, ...secured, ...rest });

/** list / create / update / delete for a simple admin resource. */
function crud(tag: string, path: string, name: string, schema: string, create: z.ZodType, update: z.ZodType, notes: { create?: string; delete?: string } = {}) {
  return {
    [`/api/v1/admin/${path}`]: {
      get: op(tag, `adminList${name}`, `List all ${path} (including unpublished)`, {
        responses: { '200': jsonResponse('All records.', collectionOf(ref(schema))), ...errors(401, 403, 500) },
      }),
      post: op(tag, `adminCreate${name}`, `Create ${path}`, {
        ...(notes.create && { description: notes.create }),
        requestBody: jsonBody(create),
        responses: { '201': jsonResponse('Created.', success(ref(schema))), ...errors(400, 401, 403, 409, 500) },
      }),
    },
    [`/api/v1/admin/${path}/{id}`]: {
      patch: op(tag, `adminUpdate${name}`, `Update ${path}`, {
        description: 'Only supplied fields change.',
        parameters: idParam,
        requestBody: jsonBody(update),
        responses: { '200': jsonResponse('Updated.', success(ref(schema))), ...errors(400, 401, 403, 404, 409, 500) },
      }),
      delete: op(tag, `adminDelete${name}`, `Delete ${path}`, {
        ...(notes.delete && { description: notes.delete }),
        parameters: idParam,
        responses: { ...noContent, ...errors(400, 401, 403, 404, 409, 500) },
      }),
    },
  };
}

const projectAction = (action: 'publish' | 'unpublish' | 'archive', summary: string, description: string, extraErrors: (400 | 404)[]) => ({
  post: op('Admin: Projects', `adminProject${action[0]!.toUpperCase()}${action.slice(1)}`, summary, {
    description,
    parameters: idParam,
    responses: { '200': jsonResponse('Updated project.', success(ref('AdminProject'))), ...errors(...extraErrors, 401, 403, 500) },
  }),
});

export const adminPaths: OpenApiPaths = {
  '/api/v1/admin/me': {
    get: op('Admin', 'adminMe', 'Current administrator', {
      responses: { '200': jsonResponse('The authenticated administrator. No tokens are returned.', success(ref('AdminMe'))), ...errors(401, 403, 500) },
    }),
  },
  '/api/v1/admin/dashboard': {
    get: op('Admin', 'adminDashboard', 'Dashboard summary', {
      description: 'Counts calculated live from PostgreSQL.',
      responses: { '200': jsonResponse('Summary counts.', success(ref('DashboardSummary'))), ...errors(401, 403, 500) },
    }),
  },
  '/api/v1/admin/profile': {
    get: op('Admin: Content', 'adminGetProfile', 'Editable profile', {
      responses: { '200': jsonResponse('The profile shown on the public site.', success(ref('AdminProfile'))), ...errors(401, 403, 404, 500) },
    }),
    patch: op('Admin: Content', 'adminUpdateProfile', 'Update the profile', {
      description: 'Only supplied fields change; null clears an optional field. Returns 404 until a profile exists.',
      requestBody: jsonBody(updateProfileSchema),
      responses: { '200': jsonResponse('Updated.', success(ref('AdminProfile'))), ...errors(400, 401, 403, 404, 500) },
    }),
  },
  '/api/v1/admin/projects': {
    get: op('Admin: Projects', 'adminListProjects', 'List all projects', {
      description: 'Published, draft and archived projects. Cursor-paginated.',
      parameters: queryParams(listAdminProjectsQuerySchema),
      responses: { '200': jsonResponse('A page of projects.', collectionOf(ref('AdminProjectListItem'), true)), ...errors(400, 401, 403, 500) },
    }),
    post: op('Admin: Projects', 'adminCreateProject', 'Create a project', {
      description: 'Validates the category and technology IDs. Creating with `published: true` requires the publish fields.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: fromZod(createProjectSchema),
            example: {
              title: 'Example Project', slug: 'example-project', shortDescription: 'A short project summary.', overview: 'Detailed project overview.',
              contribution: 'My contribution.', status: 'IN_PROGRESS', projectType: 'PERSONAL', featured: false, published: false,
              startDate: '2026-01-01', endDate: null, repositoryUrl: null, liveUrl: null, technologyIds: [],
            },
          },
        },
      },
      responses: { '201': jsonResponse('Created.', success(ref('AdminProject'))), ...errors(400, 401, 403, 409, 500) },
    }),
  },
  '/api/v1/admin/projects/{id}': {
    get: op('Admin: Projects', 'adminGetProject', 'Get a project by ID', {
      parameters: idParam,
      responses: { '200': jsonResponse('The project.', success(ref('AdminProject'))), ...errors(400, 401, 403, 404, 500) },
    }),
    patch: op('Admin: Projects', 'adminUpdateProject', 'Update a project', {
      description: 'Only supplied fields change. `technologyIds` and `features` replace the existing lists atomically. Use the publish endpoints to change publication state.',
      parameters: idParam,
      requestBody: jsonBody(updateProjectSchema),
      responses: { '200': jsonResponse('Updated.', success(ref('AdminProject'))), ...errors(400, 401, 403, 404, 409, 500) },
    }),
    delete: op('Admin: Projects', 'adminDeleteProject', 'Delete a project', {
      description: 'Features and technology links are deleted; media is kept but detached. Prefer archiving to preserve history.',
      parameters: idParam,
      responses: { ...noContent, ...errors(400, 401, 403, 404, 500) },
    }),
  },
  '/api/v1/admin/projects/{id}/publish': projectAction('publish', 'Publish a project', 'Requires title, slug, short description, category, contribution and a non-archived status.', [400, 404]),
  '/api/v1/admin/projects/{id}/unpublish': projectAction('unpublish', 'Unpublish a project', 'Hides the project from public endpoints.', [400, 404]),
  '/api/v1/admin/projects/{id}/archive': projectAction('archive', 'Archive a project', 'Sets status ARCHIVED and unpublishes it.', [400, 404]),
  ...crud('Admin: Content', 'experience', 'Experience', 'AdminExperience', createExperienceSchema, updateExperienceSchema, {
    create: 'A current position must not have an end date; a past one must.',
  }),
  ...crud('Admin: Content', 'education', 'Education', 'AdminEducation', createEducationSchema, updateEducationSchema),
  ...crud('Admin: Content', 'skills', 'Skill', 'AdminSkill', createSkillSchema, updateSkillSchema),
  ...crud('Admin: Content', 'technologies', 'Technology', 'AdminTechnology', createTechnologySchema, updateTechnologySchema, {
    delete: 'Refused with 409 while any project uses the technology.',
  }),
  ...contactMessageAdminPaths(),
  '/api/v1/admin/media': {
    get: op('Admin: Media', 'adminListMedia', 'List media assets', {
      parameters: queryParams(listMediaQuerySchema),
      responses: { '200': jsonResponse('A page of media assets.', collectionOf(ref('AdminMedia'), true)), ...errors(400, 401, 403, 500) },
    }),
    post: op('Admin: Media', 'adminUploadMedia', 'Upload a media file', {
      description: 'JPEG, PNG, WebP or PDF, checked by file content. Size limit is configurable (default 5 MB). `altText` is required for images.',
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['file'],
              properties: { file: { type: 'string', contentMediaType: 'application/octet-stream', format: 'binary' }, ...(fromZod(uploadMediaFieldsSchema).properties as object) },
            },
          },
        },
      },
      responses: { '201': jsonResponse('Uploaded.', success(ref('AdminMedia'))), ...errors(400, 401, 403, 413, 415, 500) },
    }),
  },
  '/api/v1/admin/media/{id}': {
    delete: op('Admin: Media', 'adminDeleteMedia', 'Delete a media asset', {
      description: 'Removes the record and the stored object; if storage removal fails, the record is restored.',
      parameters: idParam,
      responses: { ...noContent, ...errors(400, 401, 403, 404, 500) },
    }),
  },
};
