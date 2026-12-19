import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { Education } from './education.types';

export function useEducation() {
  return useQuery({
    queryKey: queryKeys.education,
    queryFn: ({ signal }) => apiClient.get<Collection<Education>>(endpoints.education, { signal }),
    select: (data) => data.items,
  });
}
