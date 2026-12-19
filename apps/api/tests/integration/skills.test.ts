import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createSkillRepository } from '../../src/modules/skills/skills.repository.js';
import { createSkillService } from '../../src/modules/skills/skills.service.js';
import { createTestApp } from '../helpers/test-app.js';

const now = new Date();
const category = { id: 'sc-1', name: 'Networking', description: null, displayOrder: 0, createdAt: now, updatedAt: now };
const skill = (id: string, name: string, displayOrder: number) => ({
  id,
  categoryId: category.id,
  name,
  description: null,
  proficiencyLevel: 'HANDS_ON_EXPERIENCE' as const,
  displayOrder,
  published: true,
  createdAt: now,
  updatedAt: now,
});
const dhcp = skill('s-1', 'DHCP', 0);
const vlans = skill('s-2', 'VLANs', 1);

const app = createTestApp({
  skills: createSkillService({
    findPublishedSkills: async () => [
      { ...dhcp, category },
      { ...vlans, category },
    ],
    findCategoriesWithPublishedSkills: async () => [{ ...category, skills: [dhcp, vlans] }],
  }),
});

describe('GET /api/v1/skills', () => {
  it('returns skills with their category and no administrative fields', async () => {
    const res = await request(app).get('/api/v1/skills');
    expect(res.status).toBe(200);
    expect(res.body.data.items[0]).toEqual({
      id: 's-1',
      name: 'DHCP',
      description: null,
      proficiencyLevel: 'HANDS_ON_EXPERIENCE',
      category: { id: 'sc-1', name: 'Networking' },
    });
    expect(res.body.data.items[0]).not.toHaveProperty('published');
  });
});

describe('GET /api/v1/skill-categories', () => {
  it('returns categories with grouped, ordered skills', async () => {
    const res = await request(app).get('/api/v1/skill-categories');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toEqual([
      {
        id: 'sc-1',
        name: 'Networking',
        description: null,
        skills: [
          { id: 's-1', name: 'DHCP', description: null, proficiencyLevel: 'HANDS_ON_EXPERIENCE' },
          { id: 's-2', name: 'VLANs', description: null, proficiencyLevel: 'HANDS_ON_EXPERIENCE' },
        ],
      },
    ]);
  });
});

describe('skill repository', () => {
  it('filters unpublished skills and respects display order', async () => {
    const skillFind = vi.fn().mockResolvedValue([]);
    const categoryFind = vi.fn().mockResolvedValue([]);
    const repo = createSkillRepository({ skill: { findMany: skillFind }, skillCategory: { findMany: categoryFind } } as never);
    await repo.findPublishedSkills();
    await repo.findCategoriesWithPublishedSkills();
    expect(skillFind.mock.calls[0]![0].where).toEqual({ published: true });
    expect(skillFind.mock.calls[0]![0].orderBy[0]).toEqual({ category: { displayOrder: 'asc' } });
    expect(categoryFind.mock.calls[0]![0]).toMatchObject({
      where: { skills: { some: { published: true } } },
      include: { skills: { where: { published: true } } },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }],
    });
  });
});
