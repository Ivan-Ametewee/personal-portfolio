import { z } from 'zod';

type JsonSchema = Record<string, unknown>;

/** JSON Schema for what clients send, derived from the same Zod schema the route validates with. */
export function fromZod(schema: z.ZodType): JsonSchema {
  const { $schema: _drop, ...json } = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }) as JsonSchema;
  return json;
}

export const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });

/** `{ success: true, data }` envelope. */
export const success = (data: JsonSchema) => ({
  type: 'object',
  required: ['success', 'data'],
  properties: { success: { const: true }, data },
});

/** Collection envelope; `nextCursor` is present on paginated endpoints. */
export const collectionOf = (item: JsonSchema, paginated = false) =>
  success({
    type: 'object',
    required: paginated ? ['items', 'nextCursor'] : ['items'],
    properties: {
      items: { type: 'array', items: item },
      ...(paginated && { nextCursor: { type: ['string', 'null'], description: 'Opaque cursor for the next page; null on the last page.' } }),
    },
  });

export const jsonResponse = (description: string, schema: JsonSchema) => ({
  description,
  content: { 'application/json': { schema } },
});

export const jsonBody = (schema: z.ZodType) => ({
  required: true,
  content: { 'application/json': { schema: fromZod(schema) } },
});

/** Query parameters, one per property of a Zod object schema. */
export function queryParams(schema: z.ZodType) {
  const json = fromZod(schema) as { properties?: Record<string, JsonSchema>; required?: string[] };
  return Object.entries(json.properties ?? {}).map(([name, s]) => ({
    name,
    in: 'query',
    required: json.required?.includes(name) ?? false,
    schema: s,
  }));
}

export const pathParam = (name: string, schema: JsonSchema, description?: string) => ({
  name,
  in: 'path',
  required: true,
  schema,
  ...(description && { description }),
});

export const errors = (...codes: (400 | 401 | 403 | 404 | 409 | 413 | 415 | 429 | 500 | 503)[]) =>
  Object.fromEntries(codes.map((c) => [String(c), { $ref: `#/components/responses/E${c}` }]));
