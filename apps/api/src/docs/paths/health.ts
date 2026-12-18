import type { OpenApiPaths } from '../openapi.js';
import { errors, jsonResponse, success } from '../openapi-helpers.js';

export const healthPaths: OpenApiPaths = {
  '/api/v1/health': {
    get: {
      tags: ['Health'],
      summary: 'Liveness',
      description: 'Reports that the process is running. Does not touch the database.',
      operationId: 'getLiveness',
      responses: {
        '200': jsonResponse(
          'The API is running.',
          success({
            type: 'object',
            required: ['status', 'service'],
            properties: { status: { const: 'ok' }, service: { const: 'personal-portfolio-api' } },
          }),
        ),
      },
    },
  },
  '/api/v1/health/ready': {
    get: {
      tags: ['Health'],
      summary: 'Readiness',
      description: 'Checks required dependencies (PostgreSQL) with a short timeout. Connection details are never exposed.',
      operationId: 'getReadiness',
      responses: {
        '200': jsonResponse(
          'All required dependencies respond.',
          success({
            type: 'object',
            required: ['status', 'dependencies'],
            properties: {
              status: { const: 'ready' },
              dependencies: { type: 'object', required: ['database'], properties: { database: { const: 'up' } } },
            },
          }),
        ),
        ...errors(503),
      },
    },
  },
};
