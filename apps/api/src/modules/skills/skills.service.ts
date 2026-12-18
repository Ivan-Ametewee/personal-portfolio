import { withDatabaseErrors } from '../../common/errors/database-error.js';
import type { ProficiencyLevel, Skill } from '../../generated/prisma/client.js';
import type { SkillCategoryRecord, SkillRecord, SkillRepository } from './skills.repository.js';

export interface SkillItemDto {
  id: string;
  name: string;
  description: string | null;
  /** Experience classification, not a certification or percentage. */
  proficiencyLevel: ProficiencyLevel;
}

export interface SkillDto extends SkillItemDto {
  category: { id: string; name: string };
}

export interface SkillCategoryDto {
  id: string;
  name: string;
  description: string | null;
  skills: SkillItemDto[];
}

const toItem = (s: Skill): SkillItemDto => ({
  id: s.id,
  name: s.name,
  description: s.description,
  proficiencyLevel: s.proficiencyLevel,
});

const toSkillDto = (s: SkillRecord): SkillDto => ({ ...toItem(s), category: { id: s.category.id, name: s.category.name } });

const toCategoryDto = (c: SkillCategoryRecord): SkillCategoryDto => ({
  id: c.id,
  name: c.name,
  description: c.description,
  skills: c.skills.map(toItem),
});

export interface SkillService {
  listSkills(): Promise<SkillDto[]>;
  listCategories(): Promise<SkillCategoryDto[]>;
}

export function createSkillService(repository: SkillRepository): SkillService {
  return {
    listSkills: async () => (await withDatabaseErrors(() => repository.findPublishedSkills())).map(toSkillDto),
    listCategories: async () => (await withDatabaseErrors(() => repository.findCategoriesWithPublishedSkills())).map(toCategoryDto),
  };
}
