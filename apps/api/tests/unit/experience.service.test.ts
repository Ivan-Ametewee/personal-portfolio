import { describe, expect, it, vi } from 'vitest';
import { createExperienceRepository } from '../../src/modules/experience/experience.repository.js';
import { createExperienceService } from '../../src/modules/experience/experience.service.js';
import { experienceRow } from '../helpers/content-fixtures.js';

describe('experience repository', () => {
  it('returns published records only, most recent first', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    await createExperienceRepository({ experience: { findMany } } as never).findPublished();
    expect(findMany).toHaveBeenCalledWith({
      where: { published: true },
      orderBy: [{ startDate: 'desc' }, { displayOrder: 'asc' }, { id: 'asc' }],
    });
  });
});

describe('experience service', () => {
  it('maps current and past positions with date-only values', async () => {
    const past = experienceRow({
      id: 'past',
      currentlyWorking: false,
      startDate: new Date('2023-11-01T00:00:00Z'),
      endDate: new Date('2023-12-31T00:00:00Z'),
    });
    const service = createExperienceService({ findPublished: async () => [experienceRow(), past] });
    const [current, previous] = await service.listPublished();
    expect(current).toEqual({
      id: 'e0000000-0000-4000-8000-000000000001',
      organization: 'Example Co',
      position: 'Engineer',
      employmentType: 'EMPLOYMENT',
      location: 'Accra, Ghana',
      description: 'Role description.',
      responsibilities: ['Built things.'],
      achievements: [],
      technologies: ['TypeScript'],
      startDate: '2025-11-01',
      endDate: null,
      current: true,
    });
    expect(previous).toMatchObject({ startDate: '2023-11-01', endDate: '2023-12-31', current: false });
    expect(current).not.toHaveProperty('published');
    expect(current).not.toHaveProperty('profileId');
  });
});
