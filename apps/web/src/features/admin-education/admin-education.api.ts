import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import { type AdminEducation, type EducationFormValues, toEducationBody } from './education-form.schema';

export function useAdminEducation() {
  return useQuery({
    queryKey: queryKeys.admin.education,
    queryFn: ({ signal }) => apiClient.get<Collection<AdminEducation>>(endpoints.admin.education.list, { signal }),
    select: (data) => data.items,
  });
}

/** After a write: the admin list, dashboard counts and the public About page. */
const refresh = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.education }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard }),
    queryClient.invalidateQueries({ queryKey: queryKeys.education }),
  ]);

/** Creates when `id` is undefined, otherwise updates that record. */
export function useSaveEducation(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: EducationFormValues) =>
      id
        ? apiClient.patch<AdminEducation>(endpoints.admin.education.detail(id), toEducationBody(values))
        : apiClient.post<AdminEducation>(endpoints.admin.education.list, toEducationBody(values)),
    onSuccess: () => refresh(queryClient),
  });
}

export function useDeleteEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(endpoints.admin.education.detail(id)),
    onSuccess: () => refresh(queryClient),
  });
}
