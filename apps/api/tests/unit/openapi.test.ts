import SwaggerParser from '@apidevtools/swagger-parser';
import { describe, expect, it } from 'vitest';
import { createOpenApiDocument } from '../../src/docs/openapi.js';

describe('OpenAPI document', () => {
  const doc = createOpenApiDocument({});

  it('is a valid OpenAPI 3.1 document', async () => {
    await expect(SwaggerParser.validate(structuredClone(doc) as never)).resolves.toBeDefined();
  });

  it('declares the API version, servers and bearer authentication', () => {
    expect(doc.info.version).toBe('1.0.0');
    expect(createOpenApiDocument({}, { serverUrls: ['https://api.example.com'] }).servers).toEqual([{ url: 'https://api.example.com' }]);
    expect(doc.components.securitySchemes.bearerAuth).toMatchObject({ type: 'http', scheme: 'bearer' });
  });

  it('defines the standard error schema', () => {
    expect(doc.components.schemas.ErrorResponse).toMatchObject({ required: ['success', 'error'] });
  });
});
