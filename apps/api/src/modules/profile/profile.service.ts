import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { type PublicProfileDto, toPublicProfileDto } from './profile.mapper.js';
import type { ProfileRepository } from './profile.repository.js';

export interface ProfileService {
  getPublicProfile(): Promise<PublicProfileDto>;
}

export function createProfileService(repository: ProfileRepository): ProfileService {
  return {
    async getPublicProfile() {
      const profile = await withDatabaseErrors(() => repository.findPrimary());
      if (!profile) throw AppError.notFound('No profile has been configured.');
      return toPublicProfileDto(profile);
    },
  };
}
