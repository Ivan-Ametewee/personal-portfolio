import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { toIsoTimestamp } from '../../common/mapping/serialize.js';
import type { Profile } from '../../generated/prisma/client.js';
import type { AdminProfileRepository } from './admin-profile.repository.js';
import type { UpdateProfileInput } from './admin-profile.schema.js';

export const PROFILE_NOT_FOUND_MESSAGE = 'No profile has been configured.';

/** The editable profile, named after its columns. */
export interface AdminProfileDto {
  id: string;
  fullName: string;
  headline: string;
  biography: string | null;
  email: string | null;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

const toDto = (p: Profile): AdminProfileDto => ({
  id: p.id,
  fullName: p.fullName,
  headline: p.headline,
  biography: p.biography,
  email: p.email,
  location: p.location,
  githubUrl: p.githubUrl,
  linkedinUrl: p.linkedinUrl,
  websiteUrl: p.websiteUrl,
  createdAt: toIsoTimestamp(p.createdAt),
  updatedAt: toIsoTimestamp(p.updatedAt),
});

export interface AdminProfileService {
  get(): Promise<AdminProfileDto>;
  update(input: UpdateProfileInput): Promise<AdminProfileDto>;
}

export function createAdminProfileService(repository: AdminProfileRepository): AdminProfileService {
  const primary = async () => {
    const profile = await repository.findPrimary();
    if (!profile) throw AppError.notFound(PROFILE_NOT_FOUND_MESSAGE);
    return profile;
  };
  return {
    async get() {
      return toDto(await withDatabaseErrors(primary));
    },
    async update(input) {
      return withDatabaseErrors(async () => toDto(await repository.update((await primary()).id, input)));
    },
  };
}
