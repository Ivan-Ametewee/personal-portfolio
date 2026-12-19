import { z } from 'zod';
import type { ProficiencyLevel } from '@/features/skills/skills.types';

export const PROFICIENCY_LEVELS = [
  'LEARNING',
  'WORKING_KNOWLEDGE',
  'PROJECT_EXPERIENCE',
  'HANDS_ON_EXPERIENCE',
] as const satisfies readonly ProficiencyLevel[];

/** GET /admin/skills item (published and hidden skills, grouped order). */
export type AdminSkill = {
  id: string;
  name: string;
  description: string | null;
  proficiencyLevel: ProficiencyLevel;
  category: { id: string; name: string };
  displayOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

/** Mirrors the API's skill rules. */
export const skillFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120, 'Name must be at most 120 characters.'),
  categoryId: z.string().min(1, 'Choose a category.'),
  proficiencyLevel: z.enum(PROFICIENCY_LEVELS),
  description: z.string().trim().max(20_000, 'Description must be at most 20000 characters.'),
  displayOrder: z.string().regex(/^\d+$/, 'Display order must be a whole number of 0 or more.'),
  published: z.boolean(),
});

export type SkillFormValues = z.input<typeof skillFormSchema>;

export const emptySkillForm = (categoryId = ''): SkillFormValues => ({
  name: '',
  categoryId,
  proficiencyLevel: 'PROJECT_EXPERIENCE',
  description: '',
  displayOrder: '0',
  published: true,
});

export const toSkillFormValues = (skill: AdminSkill): SkillFormValues => ({
  name: skill.name,
  categoryId: skill.category.id,
  proficiencyLevel: skill.proficiencyLevel,
  description: skill.description ?? '',
  displayOrder: String(skill.displayOrder),
  published: skill.published,
});

/** Request body for POST and PATCH /admin/skills. */
export const toSkillBody = (v: SkillFormValues) => ({
  name: v.name.trim(),
  categoryId: v.categoryId,
  proficiencyLevel: v.proficiencyLevel,
  description: v.description.trim() || null,
  displayOrder: Number(v.displayOrder),
  published: v.published,
});
