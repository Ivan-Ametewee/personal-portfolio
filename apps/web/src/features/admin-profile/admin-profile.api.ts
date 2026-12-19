import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import { type AdminProfile, type ProfileFormValues, toProfileBody } from './profile-form.schema';

export function useAdminProfile() {
  return useQuery({
    queryKey: queryKeys.admin.profile,
    queryFn: ({ signal }) => apiClient.get<AdminProfile>(endpoints.admin.profile, { signal }),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ProfileFormValues) => apiClient.patch<AdminProfile>(endpoints.admin.profile, toProfileBody(values)),
    onSuccess: async (profile) => {
      queryClient.setQueryData(queryKeys.admin.profile, profile);
      // The public home, About and Contact pages read the profile.
      await queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
  });
}
