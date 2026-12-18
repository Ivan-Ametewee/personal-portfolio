import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createOpenApiDocument } from '../../src/docs/openapi.js';
import { apiPaths } from '../../src/docs/paths/index.js';
import { createTestApp } from '../helpers/test-app.js';

const SAMPLE_PARAMS: Record<string, string> = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  slug: 'sample-slug',
};

const operations = Object.entries(apiPaths).flatMap(([path, methods]) =>
  Object.keys(methods).map((method) => ({ method: method as 'get' | 'post' | 'patch' | 'delete', path })),
);

describe('OpenAPI paths match the implementation', () => {
  const app = createTestApp();

  it('documents at least one operation', () => {
    expect(operations.length).toBeGreaterThan(0);
  });

  it.each(operations)('$method $path exists', async ({ method, path }) => {
    const url = path.replace(/\{(\w+)\}/g, (_m, name: string) => SAMPLE_PARAMS[name] ?? 'x');
    const res = await request(app)[method](url);
    // The catch-all 404 means no route matched; any other outcome (incl. 401/400/500 from fake services) means it exists.
    expect(res.body?.error?.message).not.toBe('The requested route does not exist.');
  });

  it('every operation has an operationId, tag and responses', () => {
    for (const methods of Object.values(apiPaths)) {
      for (const op of Object.values(methods) as { operationId?: string; tags?: string[]; responses?: object }[]) {
        expect(op.operationId).toBeTruthy();
        expect(op.tags?.length).toBeGreaterThan(0);
        expect(Object.keys(op.responses ?? {}).length).toBeGreaterThan(0);
      }
    }
  });

  it('operationIds are unique', () => {
    const ids = Object.values(apiPaths).flatMap((m) => Object.values(m).map((op) => (op as { operationId: string }).operationId));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('the full document is valid OpenAPI', async () => {
    const SwaggerParser = (await import('@apidevtools/swagger-parser')).default;
    await expect(SwaggerParser.validate(structuredClone(createOpenApiDocument(apiPaths)) as never)).resolves.toBeDefined();
  });
});
