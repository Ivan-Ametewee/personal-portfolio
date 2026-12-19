import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { ProjectSummary } from './projects.types';

export function useFeaturedProjects() {
  return useQuery({
    queryKey: queryKeys.projects.featured,
    queryFn: ({ signal }) => apiClient.get<Collection<ProjectSummary>>(endpoints.projects.featured, { signal }),
    select: (data) => data.items,
  });
}
