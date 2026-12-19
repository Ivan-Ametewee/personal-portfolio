import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SkillCategory } from '@/features/skills/skills.types';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import { type AdminSkill, type SkillFormValues, toSkillBody } from './skill-form.schema';

export function useAdminSkills() {
  return useQuery({
    queryKey: queryKeys.admin.skills,
    queryFn: ({ signal }) => apiClient.get<Collection<AdminSkill>>(endpoints.admin.skills.list, { signal }),
    select: (data) => data.items,
  });
}

/** Every skill category, including empty ones, for assigning skills. */
export function useSkillCategoryOptions() {
  return useQuery({
    queryKey: queryKeys.skillCategories,
    queryFn: ({ signal }) => apiClient.get<Collection<SkillCategory>>(endpoints.skillCategories, { signal }),
    select: (data) => data.items.map(({ id, name }) => ({ id, name })),
  });
}

const refresh = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.skills }),
    queryClient.invalidateQueries({ queryKey: queryKeys.skillCategories }),
  ]);

/** Creates when `id` is undefined, otherwise updates that skill. */
export function useSaveSkill(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: SkillFormValues) =>
      id
        ? apiClient.patch<AdminSkill>(endpoints.admin.skills.detail(id), toSkillBody(values))
        : apiClient.post<AdminSkill>(endpoints.admin.skills.list, toSkillBody(values)),
    onSuccess: () => refresh(queryClient),
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(endpoints.admin.skills.detail(id)),
    onSuccess: () => refresh(queryClient),
  });
}
