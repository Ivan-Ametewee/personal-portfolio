import type { Education, Experience } from '../../src/generated/prisma/client.js';

const now = new Date('2026-01-01T00:00:00Z');

export function experienceRow(overrides: Partial<Experience> = {}): Experience {
  return {
    id: 'e0000000-0000-4000-8000-000000000001',
    profileId: '00000000-0000-4000-8000-000000000001',
    organization: 'Example Co',
    position: 'Engineer',
    employmentType: 'EMPLOYMENT',
    location: 'Accra, Ghana',
    description: 'Role description.',
    responsibilities: ['Built things.'],
    achievements: [],
    technologies: ['TypeScript'],
    startDate: new Date('2025-11-01T00:00:00Z'),
    endDate: null,
    currentlyWorking: true,
    displayOrder: 0,
    published: true,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function educationRow(overrides: Partial<Education> = {}): Education {
  return {
    id: 'd0000000-0000-4000-8000-000000000001',
    profileId: '00000000-0000-4000-8000-000000000001',
    institution: 'Example University',
    qualification: 'BSc. Computer Engineering',
    specialization: null,
    description: null,
    startDate: new Date('2022-01-01T00:00:00Z'),
    endDate: new Date('2025-09-01T00:00:00Z'),
    grade: 'First Class Honours',
    displayOrder: 0,
    published: true,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}
