import type { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

const include = { category: true } satisfies Prisma.SkillInclude;
export type AdminSkillRecord = Prisma.SkillGetPayload<{ include: typeof include }>;

export interface AdminSkillRepository {
  /** All skills, published or not, grouped by category order then skill order. */
  findAll(): Promise<AdminSkillRecord[]>;
  categoryExists(id: string): Promise<boolean>;
  create(data: Prisma.SkillUncheckedCreateInput): Promise<AdminSkillRecord>;
  update(id: string, data: Prisma.SkillUncheckedUpdateInput): Promise<AdminSkillRecord>;
  delete(id: string): Promise<void>;
}

export function createAdminSkillRepository(prisma?: Pick<PrismaClient, 'skill' | 'skillCategory'>): AdminSkillRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findAll: () =>
      db().skill.findMany({
        include,
        orderBy: [{ category: { displayOrder: 'asc' } }, { category: { name: 'asc' } }, { displayOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }],
      }),
    categoryExists: async (id) => (await db().skillCategory.count({ where: { id } })) > 0,
    create: (data) => db().skill.create({ data, include }),
    update: (id, data) => db().skill.update({ where: { id }, data, include }),
    delete: async (id) => {
      await db().skill.delete({ where: { id }, select: { id: true } });
    },
  };
}
