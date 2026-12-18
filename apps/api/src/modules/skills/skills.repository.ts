import type { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

const skillOrder = [{ displayOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }] satisfies Prisma.SkillOrderByWithRelationInput[];
const categoryOrder = [{ displayOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }] satisfies Prisma.SkillCategoryOrderByWithRelationInput[];

const skillWithCategory = { include: { category: true } } as const;
const categoryWithSkills = { include: { skills: { where: { published: true }, orderBy: skillOrder } } } as const;

export type SkillRecord = Prisma.SkillGetPayload<typeof skillWithCategory>;
export type SkillCategoryRecord = Prisma.SkillCategoryGetPayload<typeof categoryWithSkills>;

export interface SkillRepository {
  /** Published skills ordered by category, then skill display order. */
  findPublishedSkills(): Promise<SkillRecord[]>;
  /** Categories that contain published skills, each with its published skills in order. */
  findCategoriesWithPublishedSkills(): Promise<SkillCategoryRecord[]>;
}

export function createSkillRepository(prisma?: Pick<PrismaClient, 'skill' | 'skillCategory'>): SkillRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findPublishedSkills: () =>
      db().skill.findMany({
        where: { published: true },
        ...skillWithCategory,
        orderBy: [{ category: { displayOrder: 'asc' } }, { category: { name: 'asc' } }, ...skillOrder],
      }),
    findCategoriesWithPublishedSkills: () =>
      db().skillCategory.findMany({
        where: { skills: { some: { published: true } } },
        ...categoryWithSkills,
        orderBy: categoryOrder,
      }),
  };
}
