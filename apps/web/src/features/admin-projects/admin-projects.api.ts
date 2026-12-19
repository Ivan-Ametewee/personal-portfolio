import { type QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TechnologyCategory } from '@/features/projects/projects.types';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { AdminProject, AdminProjectListItem } from './admin-projects.types';
import { type ProjectFormValues, toCreateProjectBody } from './project-form.schema';

const PAGE_SIZE = 50;

export function useAdminProjects() {
  return useInfiniteQuery({
    queryKey: queryKeys.admin.projects.list,
    queryFn: ({ pageParam, signal }) =>
      apiClient.get<Collection<AdminProjectListItem>>(endpoints.admin.projects.list, { query: { limit: PAGE_SIZE, cursor: pageParam }, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export type TechnologyOption = { id: string; name: string; slug: string; category: TechnologyCategory };

/** Technologies to choose from in the project form (public list, alphabetical). */
export function useTechnologyOptions() {
  return useQuery({
    queryKey: queryKeys.technologies,
    queryFn: ({ signal }) => apiClient.get<Collection<TechnologyOption>>(endpoints.technologies, { signal }),
    select: (data) => data.items,
  });
}

/** After any project write: admin lists, the dashboard counts and the public catalogue may all have changed. */
export function invalidateProjectQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.projects.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard }),
    queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
  ]);
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ProjectFormValues) => apiClient.post<AdminProject>(endpoints.admin.projects.list, toCreateProjectBody(values)),
    onSuccess: () => invalidateProjectQueries(queryClient),
  });
}
