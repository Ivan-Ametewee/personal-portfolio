import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { EmploymentType, Experience } from './experience.types';

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  EMPLOYMENT: 'Employment',
  INTERNSHIP: 'Internship',
  NATIONAL_SERVICE: 'National service',
  CONTRACT: 'Contract',
  OTHER: 'Other',
};

export function useExperience() {
  return useQuery({
    queryKey: queryKeys.experience,
    queryFn: ({ signal }) => apiClient.get<Collection<Experience>>(endpoints.experience, { signal }),
    select: (data) => data.items,
  });
}
