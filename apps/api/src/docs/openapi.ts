import { errorResponses, schemas } from './openapi-components.js';

export interface OpenApiOptions {
  /** Server URLs shown in Swagger UI. Defaults to the API's own origin. */
  serverUrls?: string[];
}

export type OpenApiPaths = Record<string, Record<string, unknown>>;

/** Builds the OpenAPI 3.1 document for API v1. Paths are added per module. */
export function createOpenApiDocument(paths: OpenApiPaths, options: OpenApiOptions = {}) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Personal Portfolio API',
      version: '1.0.0',
      description: [
        'REST API for the personal portfolio: public content, contact submissions and administration.',
        '',
        '**Responses** use `{ success: true, data }`; collections return `{ items, nextCursor? }`.',
        '**Errors** use `{ success: false, error: { code, message, details?, requestId } }`.',
        '**Pagination** is cursor-based: pass `limit` (1–100, default 20) and the previous page\'s `nextCursor` as `cursor`.',
        '**Administration** endpoints require a Supabase access token (`Authorization: Bearer <token>`) for an active administrator.',
      ].join('\n'),
    },
    servers: (options.serverUrls?.length ? options.serverUrls : ['/']).map((url) => ({ url })),
    tags: [
      { name: 'Health' },
      { name: 'Public' },
      { name: 'Contact' },
      { name: 'Admin' },
      { name: 'Admin: Projects' },
      { name: 'Admin: Content' },
      { name: 'Admin: Messages' },
      { name: 'Admin: Media' },
    ],
    paths,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Supabase Auth access token of an active administrator.',
        },
      },
      schemas,
      responses: errorResponses,
    },
  };
}
