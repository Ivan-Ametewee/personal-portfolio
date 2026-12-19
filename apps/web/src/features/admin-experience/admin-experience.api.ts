import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import { type AdminExperience, type ExperienceFormValues, toExperienceBody } from './experience-form.schema';

export function useAdminExperience() {
  return useQuery({
    queryKey: queryKeys.admin.experience,
    queryFn: ({ signal }) => apiClient.get<Collection<AdminExperience>>(endpoints.admin.experience.list, { signal }),
    select: (data) => data.items,
  });
}

/** After a write: the admin list, dashboard counts and the public experience pages. */
const refresh = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.experience }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard }),
    queryClient.invalidateQueries({ queryKey: queryKeys.experience }),
  ]);

/** Creates when `id` is undefined, otherwise updates that record. */
export function useSaveExperience(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ExperienceFormValues) =>
      id
        ? apiClient.patch<AdminExperience>(endpoints.admin.experience.detail(id), toExperienceBody(values))
        : apiClient.post<AdminExperience>(endpoints.admin.experience.list, toExperienceBody(values)),
    onSuccess: () => refresh(queryClient),
  });
}

export function useDeleteExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(endpoints.admin.experience.detail(id)),
    onSuccess: () => refresh(queryClient),
  });
}
