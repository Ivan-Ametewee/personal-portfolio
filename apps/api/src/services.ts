import type { Env } from './config/env.js';
import { createMediaStorage } from './integrations/supabase/media-storage.js';
import { lazySupabaseServerClient } from './integrations/supabase/supabase.client.js';
import { createAdminContactMessageRepository } from './modules/admin-contact-messages/admin-contact-messages.repository.js';
import {
  type AdminContactMessageService,
  createAdminContactMessageService,
} from './modules/admin-contact-messages/admin-contact-messages.service.js';
import {
  type AdminDashboardService,
  createAdminDashboardRepository,
  createAdminDashboardService,
} from './modules/admin-dashboard/admin-dashboard.service.js';
import { createAdminEducationRepository } from './modules/admin-education/admin-education.repository.js';
import { type AdminEducationService, createAdminEducationService } from './modules/admin-education/admin-education.service.js';
import { createAdminExperienceRepository } from './modules/admin-experience/admin-experience.repository.js';
import { type AdminExperienceService, createAdminExperienceService } from './modules/admin-experience/admin-experience.service.js';
import { createAdminMediaRepository } from './modules/admin-media/admin-media.repository.js';
import { type AdminMediaService, createAdminMediaService } from './modules/admin-media/admin-media.service.js';
import { createAdminProjectRepository } from './modules/admin-projects/admin-projects.repository.js';
import { type AdminProjectService, createAdminProjectService } from './modules/admin-projects/admin-projects.service.js';
import { createAdminSkillRepository } from './modules/admin-skills/admin-skills.repository.js';
import { type AdminSkillService, createAdminSkillService } from './modules/admin-skills/admin-skills.service.js';
import { createAdminTechnologyRepository } from './modules/admin-technologies/admin-technologies.repository.js';
import {
  type AdminTechnologyService,
  createAdminTechnologyService,
} from './modules/admin-technologies/admin-technologies.service.js';
import { createAdminRepository } from './modules/admin/admin.repository.js';
import { createAdminService, type AdminService } from './modules/admin/admin.service.js';
import { createSupabaseTokenVerifier, type TokenVerifier } from './modules/auth/token-verifier.js';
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
import { createAdminProfileRepository } from './modules/admin-profile/admin-profile.repository.js';
import { type AdminProfileService, createAdminProfileService } from './modules/admin-profile/admin-profile.service.js';
import { createProfileService, type ProfileService } from './modules/profile/profile.service.js';
import { createProjectRepository } from './modules/projects/projects.repository.js';
import { createProjectService, type ProjectService } from './modules/projects/projects.service.js';

/** Application services injected into routers. Tests can substitute fakes. */
export interface AppServices {
  auth: TokenVerifier;
  admin: AdminService;
  adminProjects: AdminProjectService;
  adminExperience: AdminExperienceService;
  adminEducation: AdminEducationService;
  adminSkills: AdminSkillService;
  adminTechnologies: AdminTechnologyService;
  adminContactMessages: AdminContactMessageService;
  adminDashboard: AdminDashboardService;
  adminMedia: AdminMediaService;
  adminProfile: AdminProfileService;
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
export function createDefaultServices(env: Pick<Env, 'SUPABASE_URL' | 'SUPABASE_SERVICE_ROLE_KEY' | 'STORAGE_BUCKET' | 'MEDIA_MAX_UPLOAD_BYTES'>): AppServices {
  const resolveUrl = createPublicUrlResolver(env.SUPABASE_URL);
  const supabase = lazySupabaseServerClient(env);
  const mediaStorage = createMediaStorage(supabase, { bucket: env.STORAGE_BUCKET, supabaseUrl: env.SUPABASE_URL });
  return {
    auth: createSupabaseTokenVerifier(supabase),
    admin: createAdminService(createAdminRepository()),
    adminProjects: createAdminProjectService(createAdminProjectRepository()),
    adminExperience: createAdminExperienceService(createAdminExperienceRepository()),
    adminEducation: createAdminEducationService(createAdminEducationRepository()),
    adminSkills: createAdminSkillService(createAdminSkillRepository()),
    adminTechnologies: createAdminTechnologyService(createAdminTechnologyRepository()),
    adminContactMessages: createAdminContactMessageService(createAdminContactMessageRepository()),
    adminDashboard: createAdminDashboardService(createAdminDashboardRepository()),
    adminMedia: createAdminMediaService(createAdminMediaRepository(), mediaStorage, {
      maxUploadBytes: env.MEDIA_MAX_UPLOAD_BYTES,
    }),
    adminProfile: createAdminProfileService(createAdminProfileRepository()),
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
