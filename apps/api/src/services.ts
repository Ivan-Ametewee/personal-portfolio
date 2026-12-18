import type { Env } from './config/env.js';
import { createHealthService, type HealthService } from './modules/health/health.service.js';
import { createContactMessageRepository } from './modules/contact-messages/contact-messages.repository.js';
import { createContactMessageService, type ContactMessageService } from './modules/contact-messages/contact-messages.service.js';
import { createSkillRepository } from './modules/skills/skills.repository.js';
import { createSkillService, type SkillService } from './modules/skills/skills.service.js';
import { createEducationRepository } from './modules/education/education.repository.js';
import { createEducationService, type EducationService } from './modules/education/education.service.js';
import { createExperienceRepository } from './modules/experience/experience.repository.js';
import { createExperienceService, type ExperienceService } from './modules/experience/experience.service.js';
import { createTechnologyRepository } from './modules/technologies/technologies.repository.js';
import { createTechnologyService, type TechnologyService } from './modules/technologies/technologies.service.js';
import { createPublicUrlResolver } from './integrations/supabase/public-url.js';
import { createProjectCategoryRepository } from './modules/project-categories/project-categories.repository.js';
import {
  createProjectCategoryService,
  type ProjectCategoryService,
} from './modules/project-categories/project-categories.service.js';
import { createProfileRepository } from './modules/profile/profile.repository.js';
import { createProfileService, type ProfileService } from './modules/profile/profile.service.js';
import { createProjectRepository } from './modules/projects/projects.repository.js';
import { createProjectService, type ProjectService } from './modules/projects/projects.service.js';

/** Application services injected into routers. Tests can substitute fakes. */
export interface AppServices {
  health: HealthService;
  profile: ProfileService;
  projects: ProjectService;
  projectCategories: ProjectCategoryService;
  technologies: TechnologyService;
  experience: ExperienceService;
  education: EducationService;
  skills: SkillService;
  contactMessages: ContactMessageService;
}

/** Wires services to Prisma-backed repositories. No connection opens until first query. */
export function createDefaultServices(env: Pick<Env, 'SUPABASE_URL'>): AppServices {
  const resolveUrl = createPublicUrlResolver(env.SUPABASE_URL);
  return {
    health: createHealthService(),
    profile: createProfileService(createProfileRepository()),
    projects: createProjectService(createProjectRepository(), resolveUrl),
    projectCategories: createProjectCategoryService(createProjectCategoryRepository()),
    technologies: createTechnologyService(createTechnologyRepository()),
    experience: createExperienceService(createExperienceRepository()),
    education: createEducationService(createEducationRepository()),
    skills: createSkillService(createSkillRepository()),
    contactMessages: createContactMessageService(createContactMessageRepository()),
  };
}
