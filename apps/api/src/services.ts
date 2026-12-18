import { createProfileRepository } from './modules/profile/profile.repository.js';
import { createProfileService, type ProfileService } from './modules/profile/profile.service.js';

/** Application services injected into routers. Tests can substitute fakes. */
export interface AppServices {
  profile: ProfileService;
}

/** Wires services to Prisma-backed repositories. No connection opens until first query. */
export function createDefaultServices(): AppServices {
  return {
    profile: createProfileService(createProfileRepository()),
  };
}
