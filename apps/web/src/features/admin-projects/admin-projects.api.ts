import { type QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TechnologyCategory } from '@/features/projects/projects.types';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { AdminProject, AdminProjectListItem } from './admin-projects.types';
import { type ProjectFormValues, toCreateProjectBody, toUpdateProjectBody } from './project-form.schema';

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

export function useAdminProject(id: string) {
  return useQuery({
    queryKey: queryKeys.admin.projects.detail(id),
    queryFn: ({ signal }) => apiClient.get<AdminProject>(endpoints.admin.projects.detail(id), { signal }),
  });
}

/** PATCHes only the fields that differ from `initial`; resolves to null when nothing changed. */
export function useUpdateProject(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ values, initial }: { values: ProjectFormValues; initial: ProjectFormValues }) => {
      const body = toUpdateProjectBody(values, initial);
      if (Object.keys(body).length === 0) return null;
      return apiClient.patch<AdminProject>(endpoints.admin.projects.detail(id), body);
    },
    onSuccess: async (project) => {
      if (!project) return;
      queryClient.setQueryData(queryKeys.admin.projects.detail(id), project);
      await invalidateProjectQueries(queryClient);
    },
  });
}

export type ProjectAction = 'publish' | 'unpublish' | 'archive';

/** POST /admin/projects/:id/{publish,unpublish,archive}; the response is the updated project. */
export function useProjectAction(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: ProjectAction) => apiClient.post<AdminProject>(endpoints.admin.projects[action](id)),
    onSuccess: async (project) => {
      queryClient.setQueryData(queryKeys.admin.projects.detail(id), project);
      await invalidateProjectQueries(queryClient);
    },
  });
}
