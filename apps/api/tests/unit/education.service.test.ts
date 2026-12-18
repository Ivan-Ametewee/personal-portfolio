import { describe, expect, it, vi } from 'vitest';
import { createEducationRepository } from '../../src/modules/education/education.repository.js';
import { createEducationService } from '../../src/modules/education/education.service.js';
import { educationRow } from '../helpers/content-fixtures.js';

describe('education repository', () => {
  it('returns published records in a consistent order', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    await createEducationRepository({ education: { findMany } } as never).findPublished();
    expect(findMany).toHaveBeenCalledWith({
      where: { published: true },
      orderBy: [{ displayOrder: 'asc' }, { startDate: { sort: 'desc', nulls: 'last' } }, { id: 'asc' }],
    });
  });
});

describe('education service', () => {
  it('keeps date-only values and excludes internal fields', async () => {
    const [dto] = await createEducationService({ findPublished: async () => [educationRow()] }).listPublished();
    expect(dto).toEqual({
      id: 'd0000000-0000-4000-8000-000000000001',
      institution: 'Example University',
      qualification: 'BSc. Computer Engineering',
      specialization: null,
      grade: 'First Class Honours',
      startDate: '2022-01-01',
      endDate: '2025-09-01',
      description: null,
    });
    for (const f of ['profileId', 'published', 'displayOrder', 'createdAt', 'updatedAt']) expect(dto).not.toHaveProperty(f);
  });

  it('handles records without dates', async () => {
    const [dto] = await createEducationService({
      findPublished: async () => [educationRow({ startDate: null, endDate: null })],
    }).listPublished();
    expect(dto).toMatchObject({ startDate: null, endDate: null });
  });
});
