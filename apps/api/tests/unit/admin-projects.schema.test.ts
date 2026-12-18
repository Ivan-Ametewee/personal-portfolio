import { describe, expect, it } from 'vitest';
import { createProjectSchema, updateProjectSchema } from '../../src/modules/admin-projects/admin-projects.schema.js';

const minimal = { title: 'Example', slug: 'example', shortDescription: 'Short.', overview: 'Overview.' };
const fields = (input: unknown) => {
  const r = createProjectSchema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => i.path.join('.') || i.code);
};

describe('createProjectSchema', () => {
  it('accepts the minimal required fields', () => {
    expect(createProjectSchema.parse(minimal)).toEqual(minimal);
  });

  it.each(['title', 'slug', 'shortDescription', 'overview'])('requires %s', (field) => {
    const { [field as keyof typeof minimal]: _drop, ...rest } = minimal;
    expect(fields(rest)).toContain(field);
  });

  it('accepts the full request example from the API specification', () => {
    const full = {
      ...minimal,
      problemStatement: 'Problem.',
      solution: 'Solution.',
      contribution: 'Mine.',
      categoryId: '550e8400-e29b-41d4-a716-446655440000',
      status: 'IN_PROGRESS',
      projectType: 'PERSONAL',
      featured: false,
      published: false,
      startDate: '2026-01-01',
      endDate: null,
      repositoryUrl: null,
      liveUrl: null,
      technologyIds: [],
    };
    expect(fields(full)).toEqual([]);
  });

  it('stores blank optional text as null', () => {
    expect(createProjectSchema.parse({ ...minimal, contribution: '   ' }).contribution).toBeNull();
  });

  it.each([
    [{ slug: 'Bad Slug' }, 'slug'],
    [{ categoryId: 'nope' }, 'categoryId'],
    [{ status: 'DONE' }, 'status'],
    [{ repositoryUrl: 'javascript:alert(1)' }, 'repositoryUrl'],
    [{ startDate: '2026-02-30' }, 'startDate'],
    [{ technologyIds: ['550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000'] }, 'technologyIds'],
    [{ startDate: '2026-02-01', endDate: '2026-01-01' }, 'endDate'],
    [{ demoType: 'INTERACTIVE' }, 'demoPath'],
    [{ displayOrder: -1 }, 'displayOrder'],
  ])('rejects %o', (patch, field) => {
    expect(fields({ ...minimal, ...patch })).toContain(field);
  });

  it('rejects server-controlled fields', () => {
    expect(fields({ ...minimal, publishedAt: '2026-01-01T00:00:00Z' })).toEqual(['unrecognized_keys']);
    expect(fields({ ...minimal, id: '550e8400-e29b-41d4-a716-446655440000' })).toEqual(['unrecognized_keys']);
  });
});

describe('updateProjectSchema', () => {
  it('accepts any subset of fields', () => {
    expect(updateProjectSchema.parse({ shortDescription: 'New.', featured: true })).toEqual({ shortDescription: 'New.', featured: true });
  });

  it('rejects an empty body, published, and unknown fields', () => {
    expect(updateProjectSchema.safeParse({}).success).toBe(false);
    expect(updateProjectSchema.safeParse({ published: true }).success).toBe(false);
    expect(updateProjectSchema.safeParse({ slug: 'ok', extra: 1 }).success).toBe(false);
  });

  it('validates supplied fields', () => {
    expect(updateProjectSchema.safeParse({ title: '  ' }).success).toBe(false);
    expect(updateProjectSchema.safeParse({ startDate: '2026-05-01', endDate: '2026-04-01' }).success).toBe(false);
  });
});
