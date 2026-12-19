import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { ProficiencyLevel, SkillCategory } from './skills.types';

/** Describes how a skill has been used; deliberately avoids words like "certified" or "expert". */
export const PROFICIENCY_LABELS: Record<ProficiencyLevel, string> = {
  LEARNING: 'Learning',
  WORKING_KNOWLEDGE: 'Working knowledge',
  PROJECT_EXPERIENCE: 'Used in projects',
  HANDS_ON_EXPERIENCE: 'Hands-on experience',
};

export function useSkillCategories() {
  return useQuery({
    queryKey: queryKeys.skillCategories,
    queryFn: ({ signal }) => apiClient.get<Collection<SkillCategory>>(endpoints.skillCategories, { signal }),
    // Categories without published skills have nothing to show.
    select: (data) => data.items.filter((category) => category.skills.length > 0),
  });
}
