import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import type { Collection } from '@/lib/api/api-types';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { MediaAsset } from './media.types';

const PAGE_SIZE = 24;

export function useMediaLibrary() {
  return useInfiniteQuery({
    queryKey: queryKeys.admin.media,
    queryFn: ({ pageParam, signal }) =>
      apiClient.get<Collection<MediaAsset>>(endpoints.admin.media.list, { query: { limit: PAGE_SIZE, cursor: pageParam }, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(endpoints.admin.media.detail(id)),
    // Project pages may show the image, so public project data is refreshed too.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.media }),
        queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
      ]),
  });
}

export type UploadInput = { file: File; altText: string; caption: string; projectId: string };

export function useUploadMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, altText, caption, projectId }: UploadInput) => {
      const form = new FormData();
      form.append('file', file);
      if (altText.trim()) form.append('altText', altText.trim());
      if (caption.trim()) form.append('caption', caption.trim());
      if (projectId) form.append('projectId', projectId);
      return apiClient.post<MediaAsset>(endpoints.admin.media.list, form);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.admin.media }),
  });
}
