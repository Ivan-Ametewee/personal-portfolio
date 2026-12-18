import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isRecordNotFound, isUniqueViolation } from '../../common/errors/prisma-errors.js';
import { toIsoTimestamp } from '../../common/mapping/serialize.js';
import type { ProficiencyLevel } from '../../generated/prisma/client.js';
import type { AdminSkillRecord, AdminSkillRepository } from './admin-skills.repository.js';
import type { CreateSkillInput, UpdateSkillInput } from './admin-skills.schema.js';

export const SKILL_NOT_FOUND_MESSAGE = 'Skill not found.';

export interface AdminSkillDto {
  id: string;
  name: string;
  description: string | null;
  proficiencyLevel: ProficiencyLevel;
  category: { id: string; name: string };
  displayOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

const toAdminSkillDto = (s: AdminSkillRecord): AdminSkillDto => ({
  id: s.id,
  name: s.name,
  description: s.description,
  proficiencyLevel: s.proficiencyLevel,
  category: { id: s.category.id, name: s.category.name },
  displayOrder: s.displayOrder,
  published: s.published,
  createdAt: toIsoTimestamp(s.createdAt),
  updatedAt: toIsoTimestamp(s.updatedAt),
});

export interface AdminSkillService {
  list(): Promise<AdminSkillDto[]>;
  create(input: CreateSkillInput): Promise<AdminSkillDto>;
  update(id: string, input: UpdateSkillInput): Promise<AdminSkillDto>;
  delete(id: string): Promise<void>;
}

export function createAdminSkillService(repository: AdminSkillRepository): AdminSkillService {
  async function assertCategory(categoryId: string | undefined) {
    if (categoryId && !(await repository.categoryExists(categoryId))) {
      throw AppError.validation([{ field: 'categoryId', message: 'Skill category does not exist.' }]);
    }
  }

  async function write(op: () => Promise<AdminSkillRecord>) {
    try {
      return toAdminSkillDto(await op());
    } catch (err) {
      if (isUniqueViolation(err)) throw AppError.conflict('A skill with this name already exists in the category.');
      if (isRecordNotFound(err)) throw AppError.notFound(SKILL_NOT_FOUND_MESSAGE);
      throw err;
    }
  }

  return {
    async list() {
      return (await withDatabaseErrors(() => repository.findAll())).map(toAdminSkillDto);
    },

    async create(input) {
      return withDatabaseErrors(async () => {
        await assertCategory(input.categoryId);
        return write(() => repository.create(input));
      });
    },

    async update(id, input) {
      return withDatabaseErrors(async () => {
        await assertCategory(input.categoryId);
        return write(() => repository.update(id, input));
      });
    },

    async delete(id) {
      await withDatabaseErrors(async () => {
        try {
          await repository.delete(id);
        } catch (err) {
          if (isRecordNotFound(err)) throw AppError.notFound(SKILL_NOT_FOUND_MESSAGE);
          throw err;
        }
      });
    },
  };
}
