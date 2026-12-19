import type { ContactMessageInput } from '@portfolio/validation';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import { endpoints } from '@/lib/api/endpoints';

export function useSubmitContactMessage() {
  return useMutation({
    mutationFn: (input: ContactMessageInput) => apiClient.post<unknown>(endpoints.contactMessages, input),
  });
}
