import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import { type AdminTechnology, type TechnologyFormValues, toTechnologyBody } from './technology-form.schema';

export function useAdminTechnologies() {
  return useQuery({
    queryKey: queryKeys.admin.technologies,
    queryFn: ({ signal }) => apiClient.get<Collection<AdminTechnology>>(endpoints.admin.technologies.list, { signal }),
    select: (data) => data.items,
  });
}

/** Technology names appear in the project picker and on public project pages. */
const refresh = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.technologies }),
    queryClient.invalidateQueries({ queryKey: queryKeys.technologies }),
    queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
  ]);

export function useSaveTechnology(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: TechnologyFormValues) =>
      id
        ? apiClient.patch<AdminTechnology>(endpoints.admin.technologies.detail(id), toTechnologyBody(values))
        : apiClient.post<AdminTechnology>(endpoints.admin.technologies.list, toTechnologyBody(values)),
    onSuccess: () => refresh(queryClient),
  });
}

export function useDeleteTechnology() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(endpoints.admin.technologies.detail(id)),
    onSuccess: () => refresh(queryClient),
  });
}
