import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';

/** GET /admin/dashboard: live counts from the database. */
export type DashboardSummary = {
  projects: { total: number; published: number; drafts: number };
  contactMessages: { total: number; unread: number };
  experienceRecords: number;
  educationRecords: number;
};

export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.admin.dashboard,
    queryFn: ({ signal }) => apiClient.get<DashboardSummary>(endpoints.admin.dashboard, { signal }),
    staleTime: 0,
  });
}
