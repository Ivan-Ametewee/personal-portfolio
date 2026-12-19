import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { ContactMessage, MessageStatus } from './messages.types';

const PAGE_SIZE = 25;

/** Newest first; `status` narrows the inbox to one status. */
export function useMessages(status?: MessageStatus) {
  return useInfiniteQuery({
    queryKey: queryKeys.admin.messages.list(status),
    queryFn: ({ pageParam, signal }) =>
      apiClient.get<Collection<ContactMessage>>(endpoints.admin.contactMessages.list, {
        query: { limit: PAGE_SIZE, cursor: pageParam, status },
        signal,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export function useMessage(id: string) {
  return useQuery({
    queryKey: queryKeys.admin.messages.detail(id),
    queryFn: ({ signal }) => apiClient.get<ContactMessage>(endpoints.admin.contactMessages.detail(id), { signal }),
  });
}

/** PATCH the status; the detail updates in place and lists and dashboard counts refresh. */
export function useUpdateMessageStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: MessageStatus) => apiClient.patch<ContactMessage>(endpoints.admin.contactMessages.detail(id), { status }),
    onSuccess: async (message) => {
      queryClient.setQueryData(queryKeys.admin.messages.detail(id), message);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.messages.all, predicate: (q) => q.queryKey[2] === 'list' }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard }),
      ]);
    },
  });
}
