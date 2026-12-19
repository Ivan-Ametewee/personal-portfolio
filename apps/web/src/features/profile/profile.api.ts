import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/api-client';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query-keys';
import type { Profile } from './profile.types';

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: ({ signal }) => apiClient.get<Profile>(endpoints.profile, { signal }),
  });
}

/** Biography split into paragraphs on blank lines; empty when there is no biography. */
export function biographyParagraphs(biography: string | null): string[] {
  return (biography ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** A headline written as 'Role | Role | Role' becomes a list of roles; otherwise a single entry. */
export function headlineRoles(headline: string): string[] {
  return headline
    .split('|')
    .map((role) => role.trim())
    .filter(Boolean);
}
