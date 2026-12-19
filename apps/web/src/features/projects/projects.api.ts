import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { ProjectCategory, ProjectDetail, ProjectListFilters, ProjectSummary } from './projects.types';

export function useFeaturedProjects() {
  return useQuery({
    queryKey: queryKeys.projects.featured,
    queryFn: ({ signal }) => apiClient.get<Collection<ProjectSummary>>(endpoints.projects.featured, { signal }),
    select: (data) => data.items,
  });
}

export const PROJECTS_PAGE_SIZE = 12;

/** Published catalogue, loaded a page at a time with the API's cursor. */
export function useProjects(filters: ProjectListFilters = {}) {
  return useInfiniteQuery({
    queryKey: queryKeys.projects.list(filters),
    queryFn: ({ pageParam, signal }) =>
      apiClient.get<Collection<ProjectSummary>>(endpoints.projects.list, {
        query: { limit: PROJECTS_PAGE_SIZE, cursor: pageParam, ...filters },
        signal,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export function useProjectCategories() {
  return useQuery({
    queryKey: queryKeys.projectCategories,
    queryFn: ({ signal }) => apiClient.get<Collection<ProjectCategory>>(endpoints.projectCategories, { signal }),
    select: (data) => data.items,
    staleTime: 10 * 60_000,
  });
}

export function useProject(slug: string) {
  return useQuery({
    queryKey: queryKeys.projects.detail(slug),
    queryFn: ({ signal }) => apiClient.get<ProjectDetail>(endpoints.projects.detail(slug), { signal }),
  });
}
