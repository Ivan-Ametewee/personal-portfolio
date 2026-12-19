export type ProficiencyLevel = 'LEARNING' | 'WORKING_KNOWLEDGE' | 'PROJECT_EXPERIENCE' | 'HANDS_ON_EXPERIENCE';

export type Skill = { id: string; name: string; description: string | null; proficiencyLevel: ProficiencyLevel | null };

/** Item of GET /skill-categories: a category with its published skills, both in display order. */
export type SkillCategory = { id: string; name: string; description: string | null; skills: Skill[] };
